"use client"

import React, { useEffect, useMemo, useState } from "react"
import { IconDownload, IconExternalLink, IconChevronDown, IconChevronRight, IconMail, IconUsersGroup, IconX, IconCheck, IconUnlink, IconLock, IconArrowBackUp } from "@tabler/icons-react"
import { adminFetch, getOrganizer } from "@/lib/admin-client"
import { downloadText } from "@/lib/download"
import { nameOf } from "@/lib/prihlaska-names"
import {
  buildPrihlaskyCsv, PREF_KINDS, KIND_LABELS, RUN_CHOICES, SUBSTITUTE_CHOICES, NEWSLETTER_CHOICES, GENDER_CHOICES,
} from "@/lib/prihlaska"
import type { StoredPrihlaska } from "@/lib/prihlaska-store"
import { useGame } from "@/lib/game-context"
import { CAST_STATUSES, statusNeedsRun, getsRejection, type CastStatus } from "@/lib/cast"
import { MAX_GROUP } from "@/lib/team-groups"
import { Segmented } from "@/components/panels/obsazeni/shared"
import { PrihlaskyStats } from "./stats"

/** Přihláška se stavem a během z Přípravy (GET /api/priprava/prihlasky). */
type Row = StoredPrihlaska & {
  status: CastStatus; runId: number | null; paidAt: string | null; paymentNote: string | null; rejectionSentAt: string | null
  /** trojice, se kterou se hlásí (propojuje Příprava), null = nespárováno */
  teamGroup: number | null
  /** pořadí náhradníka z losování */
  substituteRank: number | null
}

// Přihlášky z veřejného formuláře /prihlaska: přehled, detail a export do CSV.
// Obsahují osobní údaje, čte je jen Příprava. Tady se přihlášce nastavuje stav
// (Přijat / Náhradník / Nejede) a běh; obsazení na postavy je v Obsazení.

const label = (list: readonly { value: string; label: string }[], v: string) => list.find(o => o.value === v)?.label ?? v
const date = (iso: string) => new Date(iso).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })

export function PrihlaskyPanel() {
  const { runs, activeRunId, addToast } = useGame()
  const [allRows, setRows] = useState<Row[] | null>(null)
  // Smazané (soft delete) se ukazují jen ve filtru Smazané, jinak se nikam nepočítají.
  const rows = useMemo(() => allRows?.filter(r => !r.deletedAt) ?? null, [allRows])
  const deleted = useMemo(() => allRows?.filter(r => r.deletedAt) ?? [], [allRows])
  const [error, setError] = useState("")
  const [open, setOpen] = useState<number | null>(null)
  const [filter, setFilter] = useState<CastStatus | "all" | "deleted">("all")
  const [busy, setBusy] = useState<number | null>(null)
  const [sending, setSending] = useState(false)
  const [pairing, setPairing] = useState<{ groups: number[][]; ambiguous: number[][] } | null>(null)
  const [linking, setLinking] = useState(false)
  /** citlivé odpovědi podle id; null = zamčeno (drží se jen do obnovení stránky) */
  const [avoid, setAvoid] = useState<Record<number, string> | null>(null)

  const reload = async () => {
    const fresh = await adminFetch("/api/priprava/prihlasky")
    if (fresh.ok) setRows(await fresh.json())
  }
  const short = (id: number) => {
    const d = allRows?.find(r => r.id === id)?.data
    return d ? `${d.firstName} ${d.lastName}` : `#${id}`
  }
  /** Ostatní členové trojice přihlášky. */
  const matesOf = (r: Row) => r.teamGroup === null ? [] : (rows ?? []).filter(x => x.teamGroup === r.teamGroup && x.id !== r.id)

  const postGroups = async (body: Record<string, unknown>, ok?: string) => {
    setLinking(true)
    try {
      const res = await adminFetch("/api/priprava/prihlasky/trojice", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error(await res.text())
      await reload()
      if (ok) addToast(ok, "success")
      return true
    } catch (e) {
      addToast((e as Error).message || "Trojici se nepodařilo uložit.", "error")
      return false
    } finally {
      setLinking(false)
    }
  }
  const suggestPairs = async () => {
    const res = await adminFetch("/api/priprava/prihlasky/trojice")
    if (!res.ok) { addToast("Návrh trojic se nenačetl.", "error"); return }
    const s = await res.json() as { groups: number[][]; ambiguous: number[][] }
    if (!s.groups.length && !s.ambiguous.length) { addToast("Žádné další trojice podle jmen nenacházím.", "info"); return }
    setPairing(s)
  }
  const approvePairs = async () => {
    if (!pairing?.groups.length) return
    if (await postGroups({ link: pairing.groups }, `Propojeno ${pairing.groups.length} trojic`)) setPairing(null)
  }
  /** Přidá přihlášku `other` (s její trojicí) do trojice přihlášky `r`. */
  const joinGroups = async (r: Row, otherId: number) => {
    const other = rows?.find(x => x.id === otherId)
    if (!other) return
    const ids = [...new Set([r.id, ...matesOf(r).map(x => x.id), other.id, ...matesOf(other).map(x => x.id)])]
    if (ids.length > MAX_GROUP) { addToast(`Trojice by měla ${ids.length} lidí. Nejdřív někoho odpoj.`, "error"); return }
    await postGroups({ link: [ids] })
  }

  /** runId undefined = aktivní běh; náhradník s null je náhradník pro oba běhy. */
  const setStatus = async (r: Row, status: CastStatus, runId: number | null | undefined) => {
    const run = runId === null && status === "substitute" ? null : runId ?? activeRunId
    const next = { status, runId: statusNeedsRun(status) ? run : null }
    if (status === "accepted" && next.runId === null) { addToast("Nejdřív založ běh.", "error"); return }
    setBusy(r.id)
    try {
      const res = await adminFetch(`/api/priprava/prihlasky/${r.id}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next),
      })
      if (!res.ok) throw new Error(await res.text())
      setRows(rs => rs && rs.map(x => x.id === r.id ? { ...x, ...next } : x))
    } catch (e) {
      addToast((e as Error).message || "Stav se neuložil.", "error")
    } finally {
      setBusy(null)
    }
  }

  const remove = async (r: Row) => {
    const who = `${r.data.firstName} ${r.data.lastName}`
    if (!window.confirm(`Smazat přihlášku ${who} (${r.data.email})?`)) return
    if (!window.confirm(`Opravdu smazat ${who}?\nHráč přijde o odkaz na přihlášku i kartu, uvolní se postava a vypadne z trojice. Vrátit to jde ve filtru Smazané, postavu a trojici pak ale nastav znovu.`)) return
    setBusy(r.id)
    try {
      const res = await adminFetch(`/api/priprava/prihlasky/${r.id}`, { method: "DELETE" })
      if (!res.ok) throw new Error(await res.text())
      await reload()
      addToast(`Přihláška ${who} smazána`, "success")
    } catch (e) {
      addToast((e as Error).message || "Přihlášku se nepodařilo smazat.", "error")
    } finally {
      setBusy(null)
    }
  }
  const restore = async (r: Row) => {
    const who = `${r.data.firstName} ${r.data.lastName}`
    setBusy(r.id)
    try {
      const res = await adminFetch(`/api/priprava/prihlasky/${r.id}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ restore: true }),
      })
      if (!res.ok) throw new Error(await res.text())
      await reload()
      addToast(`Přihláška ${who} vrácena. Postavu a trojici nastav znovu.`, "success")
    } catch (e) {
      addToast((e as Error).message || "Přihlášku se nepodařilo vrátit.", "error")
    } finally {
      setBusy(null)
    }
  }

  // Mail o nepřijetí jde náhradníkům a odmítnutým, kteří ho ještě nedostali.
  const toReject = rows?.filter(r => getsRejection(r.status) && !r.rejectionSentAt) ?? []
  const sendRejections = async () => {
    const subs = toReject.filter(r => r.status === "substitute").length
    const msg = `Poslat mail o nepřijetí ${toReject.length} ${toReject.length === 1 ? "přihlášce" : "přihláškám"}`
      + ` (náhradníci ${subs}, nejede ${toReject.length - subs})?\nKaždý se dozví, jestli a do kdy ho držíme na náhradnickém seznamu podle své přihlášky.`
    if (!window.confirm(msg)) return
    setSending(true)
    try {
      const res = await adminFetch("/api/priprava/hraci/mail", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: "neprijeti", prihlaskaIds: toReject.map(r => r.id), by: getOrganizer() }),
      })
      if (!res.ok) throw new Error(await res.text())
      const out = await res.json() as { sent: number; skipped: number; failed: number }
      addToast(`Odesláno ${out.sent}${out.skipped ? `, vynecháno ${out.skipped}` : ""}${out.failed ? `, selhalo ${out.failed}` : ""}`, out.failed ? "error" : "success")
      await reload()
    } catch (e) {
      addToast((e as Error).message || "Maily se nepodařilo odeslat", "error")
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    adminFetch("/api/priprava/prihlasky")
      .then(async r => r.ok ? r.json() : Promise.reject(new Error(await r.text())))
      .then(d => { if (!cancelled) setRows(d) })
      .catch(e => { if (!cancelled) setError(e?.message || "Přihlášky se nenačetly.") })
    return () => { cancelled = true }
  }, [])

  const statusCounts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const r of rows ?? []) m[r.status] = (m[r.status] ?? 0) + 1
    return m
  }, [rows])
  const shown = (filter === "deleted" ? deleted : rows?.filter(r => filter === "all" || r.status === filter) ?? [])
    .sort((a, b) => filter === "substitute" ? (a.substituteRank ?? 1e9) - (b.substituteRank ?? 1e9) : 0)
  const unpaired = rows?.filter(r => r.data.paths.team && r.teamGroup === null).length ?? 0

  const counts = useMemo(() => rows && {
    adult: rows.filter(r => r.data.paths.adult).length,
    team: rows.filter(r => r.data.paths.team).length,
    student: rows.filter(r => r.data.paths.student).length,
  }, [rows])

  const exportCsv = () => {
    if (!rows) return
    const csv = buildPrihlaskyCsv([...rows].reverse().map(r => ({ createdAt: date(r.createdAt), updatedAt: date(r.updatedAt), data: r.data })), nameOf)
    downloadText(`prihlasky-${new Date().toISOString().slice(0, 10)}.csv`, "﻿" + csv)
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1100 }}>
      <p style={{ margin: 0, color: "var(--c-text-muted)", fontSize: "0.92rem", lineHeight: 1.55, maxWidth: 760 }}>
        Přihlášky z veřejného formuláře. Hráč po odeslání dostane tajný odkaz a může přihlášku upravovat, i když už přihlašování skončilo. Přijatému hráči se úpravy zavřou se zveřejněním obsazení.
        Medailonky ve formuláři se berou z Textů (pole Medailonek a Citlivá témata).
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <a className="tool-btn" href="/prihlaska" target="_blank" rel="noreferrer"><IconExternalLink size={15} /> Otevřít formulář</a>
        <button className="tool-btn tool-btn-primary" disabled={!rows?.length} onClick={exportCsv}><IconDownload size={15} /> Stáhnout CSV</button>
        <button className="tool-btn" disabled={sending || toReject.length === 0} onClick={sendRejections}
          title="Náhradníkům a přihláškám ve stavu Nejede, které mail ještě nedostaly. Text se upravuje v E-mailech.">
          <IconMail size={15} /> {sending ? "Posílám…" : `Poslat mail o nepřijetí (${toReject.length})`}
        </button>
        <button className="tool-btn" disabled={linking || !rows} onClick={suggestPairs}
          title="Navrhne trojice podle jmen v poli „S kým se hlásíš“. Před losováním musí být trojice propojené.">
          <IconUsersGroup size={15} /> Spárovat trojice{unpaired > 0 ? ` (nespárováno ${unpaired})` : ""}
        </button>
        {avoid
          ? <button className="tool-btn" onClick={() => setAvoid(null)} title="Skryje citlivé odpovědi. Po obnovení stránky jsou skryté i tak.">
              <IconLock size={15} /> Zamknout citlivé odpovědi ({Object.keys(avoid).length})
            </button>
          : <AvoidUnlock onUnlock={setAvoid} />}
        {rows && counts && (
          <span style={{ fontSize: "0.82rem", color: "var(--c-text-muted)" }}>
            {rows.length} přihlášek · dospělí {counts.adult} · týmy {counts.team} · studenti {counts.student}
          </span>
        )}
      </div>
      {pairing && (
        <div className="cast-proposal" role="status" style={{ alignItems: "flex-start" }}>
          <div style={{ minWidth: 0, fontSize: "0.85rem", lineHeight: 1.5 }}>
            <span style={{ fontWeight: 700, color: "var(--c-text)" }}>Návrh trojic podle jmen: {pairing.groups.length}</span>
            <ul style={{ margin: "6px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
              {pairing.groups.map((g, i) => (
                <li key={g.join("-")} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span>{g.map(short).join(" · ")}{g.length < MAX_GROUP && <span style={{ color: "var(--c-text-faint)" }}> (jen dva)</span>}</span>
                  <button className="cast-drop" aria-label={`Vyškrtnout trojici ${g.map(short).join(", ")}`}
                    onClick={() => setPairing(p => p && { ...p, groups: p.groups.filter((_, j) => j !== i) })}><IconX size={14} /></button>
                </li>
              ))}
            </ul>
            {pairing.ambiguous.length > 0 && (
              <p style={{ margin: "8px 0 0", color: "var(--c-accent)" }}>
                Nejednoznačné (víc než tři lidi se zmiňují navzájem), propoj ručně v detailu přihlášky:{" "}
                {pairing.ambiguous.map(g => g.map(short).join(", ")).join(" | ")}
              </p>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="tool-btn tool-btn-primary" disabled={linking || pairing.groups.length === 0} onClick={approvePairs}>
              <IconCheck size={15} /> Propojit ({pairing.groups.length})
            </button>
            <button className="tool-btn" disabled={linking} onClick={() => setPairing(null)}><IconX size={15} /> Zahodit</button>
          </div>
        </div>
      )}
      {rows && rows.length > 0 && <PrihlaskyStats rows={rows} />}
      {allRows && allRows.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="group" aria-label="Filtr podle stavu">
          {([{ value: "all", label: "Všechny" }, ...CAST_STATUSES] as const).map(o => (
            <button key={o.value} className={filter === o.value ? "filter-chip filter-chip-on" : "filter-chip"} aria-pressed={filter === o.value} onClick={() => setFilter(o.value)}>
              {o.label} <span style={{ opacity: 0.7 }}>{o.value === "all" ? rows?.length ?? 0 : statusCounts[o.value] ?? 0}</span>
            </button>
          ))}
          {deleted.length > 0 && (
            <button className={filter === "deleted" ? "filter-chip filter-chip-on" : "filter-chip"} aria-pressed={filter === "deleted"} onClick={() => setFilter("deleted")}>
              Smazané <span style={{ opacity: 0.7 }}>{deleted.length}</span>
            </button>
          )}
        </div>
      )}
      {error && <p role="alert" className="conflict" style={{ margin: 0 }}>{error}</p>}
      {allRows && allRows.length === 0 && <p style={{ color: "var(--c-text-muted)" }}>Zatím žádná přihláška.</p>}
      {allRows && allRows.length > 0 && shown.length === 0 && <p style={{ color: "var(--c-text-muted)" }}>V tomhle stavu žádná přihláška není.</p>}
      {allRows && allRows.length > 0 && shown.length > 0 && (
        <div className="spisy-table-wrap">
          <table className="spisy-table">
            <thead><tr><th aria-label="Detail" /><th>Hráč</th><th>Stav</th><th>Chce běh</th><th>Hlásí se za</th><th>★ Chci moc</th><th>Odesláno</th><th aria-label="Smazat" /></tr></thead>
            <tbody>
              {shown.map(r => {
                const d = r.data
                const wants = (["adult", "character"] as const).flatMap(k => Object.entries(d.prefs[k]).filter(([, v]) => v === "yes").map(([id]) => nameOf(k, id)))
                const isOpen = open === r.id
                return (
                  <React.Fragment key={r.id}>
                    <tr>
                      <td><button className="icon-btn" aria-expanded={isOpen} aria-label={`Detail ${d.firstName} ${d.lastName}`} onClick={() => setOpen(isOpen ? null : r.id)}>
                        {isOpen ? <IconChevronDown size={15} /> : <IconChevronRight size={15} />}</button></td>
                      <td><span style={{ fontWeight: 700 }}>{d.firstName} {d.lastName}</span>{d.nickname && <span style={{ color: "var(--c-text-muted)" }}> · {d.nickname}</span>}</td>
                      {r.deletedAt ? <td style={{ color: "var(--c-text-muted)" }}>smazáno {date(r.deletedAt)}</td> : <td>
                        <span style={{ display: "inline-flex", gap: 6, whiteSpace: "nowrap" }}>
                          <Segmented label={`Stav ${d.firstName} ${d.lastName}`} options={[...CAST_STATUSES]} value={r.status} busy={busy === r.id}
                            onChange={s => setStatus(r, s, r.runId ?? undefined)} />
                          {statusNeedsRun(r.status) && (
                            <select className="circle-select" style={{ width: "auto" }} value={r.runId ?? ""} disabled={busy === r.id} aria-label={`Běh ${d.firstName} ${d.lastName}`}
                              onChange={e => setStatus(r, r.status, e.target.value ? Number(e.target.value) : null)}>
                              {r.status === "substitute"
                                ? <option value="">Oba běhy</option>
                                : r.runId === null && <option value="" disabled>Vybrat běh…</option>}
                              {runs.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
                            </select>
                          )}
                        </span>
                        {r.status === "substitute" && r.substituteRank !== null && (
                          <span style={{ display: "block", fontSize: "0.76rem", color: "var(--c-text-muted)", marginTop: 2 }}>náhradník č. {r.substituteRank}</span>
                        )}
                        {r.rejectionSentAt && getsRejection(r.status) && (
                          <span style={{ display: "block", fontSize: "0.76rem", color: "var(--c-text-muted)", marginTop: 2 }}>
                            mail o nepřijetí {new Date(r.rejectionSentAt).toLocaleDateString("cs-CZ")}
                          </span>
                        )}
                      </td>}
                      <td style={{ color: "var(--c-text-muted)" }}>{label(RUN_CHOICES, d.run).split(",")[0]}</td>
                      <td>
                        {[d.paths.adult && "dospělý", d.paths.team && `tým (${Object.keys(d.team.picks).map(t => nameOf("team", t).replace("Tým ", "")).join(", ")})`, d.paths.student && "student"].filter(Boolean).join(", ")}
                        {d.paths.team && (
                          <span style={{ display: "block", fontSize: "0.76rem", color: r.teamGroup === null ? "var(--c-accent)" : "var(--c-text-muted)" }}>
                            {r.teamGroup === null ? "trojice nespárovaná" : `s: ${matesOf(r).map(x => short(x.id)).join(", ")}`}
                          </span>
                        )}
                      </td>
                      <td>{wants.join(", ") || <span style={{ color: "var(--c-text-faint)" }}>—</span>}</td>
                      <td style={{ color: "var(--c-text-muted)", whiteSpace: "nowrap" }}>{date(r.createdAt)}{r.edits > 0 && ` · upr. ${r.edits}×`}</td>
                      <td>{r.deletedAt
                        ? <button className="cast-drop" disabled={busy === r.id} aria-label={`Vrátit přihlášku ${d.firstName} ${d.lastName}`}
                            title="Vrátit smazanou přihlášku" onClick={() => restore(r)}><IconArrowBackUp size={15} /></button>
                        : <button className="cast-drop" disabled={busy === r.id} aria-label={`Smazat přihlášku ${d.firstName} ${d.lastName}`}
                            title="Smazat přihlášku" onClick={() => remove(r)}><IconX size={15} /></button>}</td>
                    </tr>
                    {isOpen && <tr><td /><td colSpan={7}>
                      <Detail p={r} avoid={avoid ? avoid[r.id] ?? "" : null} />
                      {d.paths.team && !r.deletedAt && (
                        <TeamLink row={r} mates={matesOf(r)} others={(rows ?? []).filter(x => x.id !== r.id && x.data.paths.team && !matesOf(r).includes(x))}
                          busy={linking} short={short} onJoin={id => joinGroups(r, id)} onUnlink={() => postGroups({ unlink: r.id })} />
                      )}
                    </td></tr>}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {!rows && !error && <p style={{ color: "var(--c-text-muted)" }}>Načítám…</p>}
    </div>
  )
}

/** Ruční propojení trojice v detailu přihlášky. */
function TeamLink({ row, mates, others, busy, short, onJoin, onUnlink }: {
  row: Row; mates: Row[]; others: Row[]; busy: boolean
  short: (id: number) => string; onJoin: (id: number) => void; onUnlink: () => void
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: "0.88rem", padding: "0 0 12px" }}>
      <span style={{ color: "var(--c-text-muted)", width: 160 }}>Trojice</span>
      <span>{mates.length ? mates.map(m => short(m.id)).join(", ") : <span style={{ color: "var(--c-accent)" }}>nespárovaná</span>}</span>
      {mates.length < MAX_GROUP - 1 && (
        <select className="circle-select" style={{ width: "auto" }} value="" disabled={busy} aria-label={`Přidat do trojice ${short(row.id)}`}
          onChange={e => { if (e.target.value) onJoin(Number(e.target.value)) }}>
          <option value="">Přidat do trojice…</option>
          {others.map(o => <option key={o.id} value={o.id}>{short(o.id)}{o.teamGroup !== null ? " (už v trojici)" : ""} · píše: {o.data.team.mates.slice(0, 40)}</option>)}
        </select>
      )}
      {mates.length > 0 && <button className="tool-btn" disabled={busy} onClick={onUnlink}><IconUnlink size={15} /> Odpojit</button>}
    </div>
  )
}

function Detail({ p: { data: d, updatedAt }, avoid }: { p: StoredPrihlaska; avoid: string | null }) {
  const row = (k: string, v: React.ReactNode) => <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 12, padding: "4px 0" }}><span style={{ color: "var(--c-text-muted)" }}>{k}</span><span>{v}</span></div>
  return (
    <div style={{ fontSize: "0.88rem", lineHeight: 1.5, padding: "4px 0 10px" }}>
      {row("Kontakt", `${d.email} · ${d.phone}`)}
      {row("Hraje", d.genderPref ? label(GENDER_CHOICES, d.genderPref) : "—")}
      {row("Náhradník", label(SUBSTITUTE_CHOICES, d.substitute))}
      {row("Newsletter", label(NEWSLETTER_CHOICES, d.newsletter))}
      {d.paths.team && row("Tým", <>s: {d.team.mates} · {Object.entries(d.team.picks).map(([t, c]) => `${nameOf("team", t)}: ${nameOf("character", c)}`).join(", ")} · {d.team.solo ? "pojede i bez nich" : "bez nich nejede"}</>)}
      {d.visionImpaired && row("Zrak", "má zrakové postižení (Nakamura)")}
      {d.noRomance && row("Romantika", "nechce hrát romantické zápletky")}
      {PREF_KINDS.map(k => {
        const yes = Object.entries(d.prefs[k]).filter(([, v]) => v === "yes").map(([id]) => nameOf(k, id))
        const no = Object.entries(d.prefs[k]).filter(([, v]) => v === "no").map(([id]) => nameOf(k, id))
        if (!yes.length && !no.length) return null
        return <React.Fragment key={k}>{row(KIND_LABELS[k], <>{yes.length > 0 && <b>★ {yes.join(", ")}</b>}{yes.length > 0 && no.length > 0 && " · "}{no.length > 0 && <s style={{ color: "var(--c-text-muted)" }}>{no.join(", ")}</s>}</>)}</React.Fragment>
      })}
      {d.noteCasting && row("K výběru postavy", d.noteCasting)}
      {d.noteOrg && row("Vzkaz", d.noteOrg)}
      {avoid !== null && row("Nechce bližší vztah s", avoid || <span style={{ color: "var(--c-text-faint)" }}>—</span>)}
      {row("Naposledy upraveno", date(updatedAt))}
    </div>
  )
}

/** Odemčení citlivých odpovědí dodatečným heslem; ověřuje server. */
function AvoidUnlock({ onUnlock }: { onUnlock: (notes: Record<number, string>) => void }) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  if (!open) return <button className="tool-btn" onClick={() => setOpen(true)}><IconLock size={15} /> Citlivé odpovědi</button>

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    try {
      const res = await adminFetch("/api/priprava/prihlasky/citlive", { headers: { "x-avoid-password": encodeURIComponent(password) } })
      if (res.ok) { onUnlock(await res.json()); return }
      setError(res.status === 403 ? "Špatné heslo." : "Odpovědi se nenačetly.")
    } catch {
      setError("Chyba sítě. Zkus to znovu.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      <input type="password" className="circle-select" style={{ width: 200 }} autoFocus autoComplete="off" aria-label="Dodatečné heslo"
        placeholder="Dodatečné heslo" value={password} onChange={e => setPassword(e.target.value)} />
      <button className="tool-btn tool-btn-primary" disabled={busy || !password}>{busy ? "Ověřuji…" : "Odemknout"}</button>
      <button type="button" className="tool-btn" onClick={() => { setOpen(false); setError("") }}>Zrušit</button>
      {error && <span role="alert" className="conflict" style={{ margin: 0 }}>{error}</span>}
    </form>
  )
}
