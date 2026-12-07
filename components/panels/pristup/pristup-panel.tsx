"use client"

import React, { useCallback, useEffect, useState } from "react"
import { IconDownload, IconWand, IconDeviceDesktopOff, IconLogout } from "@tabler/icons-react"
import { useGame } from "@/lib/game-context"
import { adminFetch } from "@/lib/admin-client"
import { downloadText } from "@/lib/download"
import { CHARACTERS } from "@/lib/data"
import { CLIENT_IDLE_LOGOUT_MS, TERMINAL_KINDS, type TerminalKind } from "@/lib/game-access"
import type { Role } from "@/lib/types"

// Příprava → Přístup do hry: kódy postav pro běh a zařízení, ze kterých se do hry
// smí přihlásit. Kódy zná jen server; zařízení se povoluje na úvodní stránce webu
// přímo na tom zařízení (heslem Přípravy), tady se jen ruší.

type CodeRow = { characterId: string; code: string }
type TerminalRow = {
  id: number; label: string; kind: TerminalKind; createdAt: string
  createdBy: string | null; revokedAt: string | null; sessions: number
}

const ROLE_GROUPS: { label: string; roles: Role[] }[] = [
  { label: "Organizátoři", roles: ["gm", "teacher"] },
  { label: "Studenti", roles: ["student", "ruze"] },
  { label: "Zařízení", roles: ["display", "library"] },
]

const kindLabel = (k: TerminalKind) => TERMINAL_KINDS.find(x => x.value === k)?.label ?? k
const day = (iso: string) => new Date(iso).toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric", year: "numeric" })

export function PristupPanel() {
  const { runs, activeRunId, addToast } = useGame()
  const [runId, setRunId] = useState<number | null>(activeRunId ?? null)
  const [codes, setCodes] = useState<CodeRow[] | null>(null)
  const [terminals, setTerminals] = useState<TerminalRow[]>([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (runId === null && activeRunId) setRunId(activeRunId) }, [activeRunId, runId])
  useEffect(() => { if (runId === null && runs.length) setRunId(runs[runs.length - 1].id) }, [runs, runId])

  const load = useCallback(async (id: number) => {
    setError("")
    try {
      const res = await adminFetch(`/api/priprava/pristup?runId=${id}`)
      if (!res.ok) { setError(await res.text() || `Načtení selhalo (${res.status})`); return }
      const data = await res.json() as { codes: CodeRow[]; terminals: TerminalRow[] }
      setCodes(data.codes)
      setTerminals(data.terminals)
    } catch {
      setError("Chyba sítě, přístup se nenačetl.")
    }
  }, [])
  useEffect(() => { if (runId) { setCodes(null); load(runId) } }, [runId, load])

  const post = async (body: Record<string, unknown>): Promise<Response | null> => {
    try {
      const res = await adminFetch("/api/priprava/pristup", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      })
      if (!res.ok) { addToast(await res.text() || "Nepodařilo se uložit", "error"); return null }
      return res
    } catch {
      addToast("Chyba sítě", "error")
      return null
    }
  }

  const codeOf = (id: string) => codes?.find(c => c.characterId === id)?.code ?? ""
  const missing = CHARACTERS.filter(c => !codeOf(c.id)).length
  const run = runs.find(r => r.id === runId)

  const generate = async () => {
    if (!runId) return
    setBusy(true)
    const res = await post({ action: "generate", runId })
    if (res) {
      const { added } = await res.json() as { added: number }
      addToast(added ? `Doplněno ${added} kódů` : "Všechny postavy už kód mají")
      await load(runId)
    }
    setBusy(false)
  }

  const saveCode = async (characterId: string, code: string): Promise<boolean> => {
    if (!runId) return false
    const res = await post({ action: "setCode", runId, characterId, code })
    if (!res) return false
    const { code: saved } = await res.json() as { code: string }
    setCodes(cs => [...(cs ?? []).filter(c => c.characterId !== characterId), { characterId, code: saved }])
    addToast("Kód uložen")
    return true
  }

  const revoke = async (t: TerminalRow) => {
    if (!window.confirm(`Zrušit povolení zařízení „${t.label}“? Kdo je na něm přihlášený, bude odhlášený, a znovu ho půjde povolit jen heslem Přípravy.`)) return
    if (await post({ action: "revokeTerminal", id: t.id })) {
      addToast("Zařízení zrušeno")
      if (runId) await load(runId)
    }
  }

  const logoutAll = async () => {
    if (!window.confirm("Odhlásit ze hry všechny na všech zařízeních? Povolená zařízení zůstanou povolená.")) return
    const res = await post({ action: "logoutAll" })
    if (res) {
      const { loggedOut } = await res.json() as { loggedOut: number }
      addToast(`Odhlášeno: ${loggedOut}`)
      if (runId) await load(runId)
    }
  }

  const exportCsv = () => {
    const esc = (v: string) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
    const lines = [["Postava", "Role", "Kód"], ...CHARACTERS.map(c => [c.name, c.role, codeOf(c.id)])]
    downloadText(`kody-${(run?.name ?? "beh").replace(/[^\p{L}\p{N}]+/gu, "-")}.csv`, "﻿" + lines.map(l => l.map(esc).join(",")).join("\n"))
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1000 }}>
      <p style={{ margin: 0, color: "var(--c-text-muted)", fontSize: "0.92rem", lineHeight: 1.55, maxWidth: 780 }}>
        Do hry se hráči přihlásí kódem své postavy, ale jen když běh běží a jen na zařízení, které tu je povolené.
        Kódy má každý běh vlastní a v prohlížeči hráčů nikde nejsou. Spuštěním běhu se chybějící kódy doplní samy.
      </p>

      <section aria-labelledby="pristup-kody" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2 id="pristup-kody" style={h2}>Kódy postav</h2>
        <div className="spisy-bar">
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.75rem", color: "var(--c-text-muted)" }}>
            Běh
            <select value={runId ?? ""} onChange={e => setRunId(Number(e.target.value))} className="spisy-select">
              {runs.map(r => <option key={r.id} value={r.id}>{r.name}{r.isActive ? " (aktivní)" : ""}</option>)}
            </select>
          </label>
          <button className="tool-btn" disabled={!codes || busy || missing === 0} onClick={generate}>
            <IconWand size={15} /> {missing ? `Doplnit chybějící kódy (${missing})` : "Všechny postavy mají kód"}
          </button>
          <button className="tool-btn" disabled={!codes} onClick={exportCsv}><IconDownload size={15} /> Stáhnout CSV</button>
        </div>

        {error && <p role="alert" className="conflict" style={{ margin: 0 }}>{error}</p>}
        {!codes && !error && <p style={{ color: "var(--c-text-muted)" }}>Načítám…</p>}

        {codes && ROLE_GROUPS.map(g => (
          <div key={g.label} className="spisy-table-wrap">
            <table className="spisy-table">
              <caption style={{ textAlign: "left", fontWeight: 700, padding: "6px 0", color: "var(--c-text)" }}>{g.label}</caption>
              <thead><tr><th style={{ width: "40%" }}>Postava</th><th>Kód</th></tr></thead>
              <tbody>
                {CHARACTERS.filter(c => g.roles.includes(c.role)).map(c => (
                  <tr key={c.id}>
                    <td>
                      <span style={{ fontWeight: 700 }}>{c.name}</span>
                      {c.role === "ruze" && <span className="hraci-badge">Růže</span>}
                      {c.role === "teacher" && <span className="hraci-badge">učitel</span>}
                    </td>
                    <td><CodeCell key={`${runId}-${c.id}-${codeOf(c.id)}`} name={c.name} value={codeOf(c.id)} onSave={code => saveCode(c.id, code)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      <section aria-labelledby="pristup-zarizeni" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2 id="pristup-zarizeni" style={h2}>Povolená zařízení</h2>
        <p style={{ margin: 0, color: "var(--c-text-muted)", fontSize: "0.88rem", lineHeight: 1.55, maxWidth: 780 }}>
          Nové zařízení povolíš tak, že na něm otevřeš úvodní stránku webu a vyplníš „Povolit zařízení“ s heslem Přípravy.
          Na <b>hráčském</b> se přihlásí jen studenti a Růže, na <b>organizátorském</b> kdokoli (GM, učitelé, obrazovky, Knihovna).
          Studenti se na terminálu po {CLIENT_IDLE_LOGOUT_MS / 60_000} minutách bez dotyku sami odhlásí.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="tool-btn" onClick={logoutAll}><IconLogout size={15} /> Odhlásit všechny ze hry</button>
        </div>
        {terminals.length === 0
          ? <p style={{ color: "var(--c-text-muted)", margin: 0 }}>Zatím není povolené žádné zařízení.</p>
          : (
            <div className="spisy-table-wrap">
              <table className="spisy-table">
                <thead><tr><th>Zařízení</th><th>Typ</th><th>Povolil</th><th>Přihlášení</th><th></th></tr></thead>
                <tbody>
                  {terminals.map(t => (
                    <tr key={t.id} data-muted={t.revokedAt ? "true" : undefined}>
                      <td><span style={{ fontWeight: 700 }}>{t.label}</span></td>
                      <td>{kindLabel(t.kind)}</td>
                      <td>{t.createdBy ?? "–"} · {day(t.createdAt)}</td>
                      <td>{t.revokedAt ? `zrušeno ${day(t.revokedAt)}` : t.sessions}</td>
                      <td style={{ textAlign: "right" }}>
                        {!t.revokedAt && (
                          <button className="tool-btn" onClick={() => revoke(t)}><IconDeviceDesktopOff size={15} /> Zrušit</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>
    </div>
  )
}

function CodeCell({ name, value, onSave }: { name: string; value: string; onSave: (code: string) => Promise<boolean> }) {
  const [draft, setDraft] = useState(value)
  const [saving, setSaving] = useState(false)
  const dirty = draft.trim() !== value
  const save = async () => {
    if (!dirty || !draft.trim()) return
    setSaving(true)
    if (!await onSave(draft)) setSaving(false)
  }
  return (
    <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <input
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter") save(); if (e.key === "Escape") setDraft(value) }}
        placeholder="bez kódu"
        aria-label={`Kód postavy ${name}`}
        className="spisy-select"
        style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.06em", width: 170 }}
      />
      {dirty && <button className="tool-btn" disabled={saving || !draft.trim()} onClick={save}>{saving ? "Ukládám…" : "Uložit"}</button>}
    </span>
  )
}

const h2: React.CSSProperties = {
  fontFamily: "var(--font-display)", textTransform: "uppercase", letterSpacing: "0.05em",
  fontSize: "1.1rem", fontWeight: 700, color: "var(--c-text)", margin: 0,
}
