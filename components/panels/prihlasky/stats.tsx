"use client"

import React, { useMemo } from "react"
import { CHARACTERS, TEAMS, UNITS, CIRCLES } from "@/lib/data"
import { SPECIALIZATION_OPTIONS } from "@/lib/setup-options"
import { nameOf } from "@/lib/prihlaska-names"
import { RUN_CHOICES, GENDER_CHOICES, KIND_LABELS, type Prihlaska } from "@/lib/prihlaska"
import { prihlaskyStats, type StatIds, type Tally } from "@/lib/prihlasky-stats"

// Sbalitelné statistiky nad tabulkou přihlášek; počítá se z načtených řádků.

const IDS: StatIds = {
  adult: CHARACTERS.filter(c => c.role === "teacher").map(c => c.id),
  character: CHARACTERS.filter(c => c.role === "student").map(c => c.id),
  unit: UNITS.map(u => u.id),
  circle: CIRCLES.map(c => c.id),
  specialization: SPECIALIZATION_OPTIONS.map(o => o.value),
  teams: Object.fromEntries(TEAMS.map(t => [t.id, t.memberIds])),
}
const TOP = 5
const YES = "var(--c-success)"
const NO = "var(--c-accent)"
const GENDER_COLORS = { f: "var(--c-accent)", m: "var(--c-teal)", any: "var(--c-text-faint)" } as const

const h3: React.CSSProperties = { fontSize: "0.75rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--c-text-muted)", margin: "0 0 8px" }
const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px 28px", marginTop: 14 }

function Bar({ parts, max }: { parts: { n: number; color: string; title: string }[]; max: number }) {
  return (
    <span style={{ display: "flex", height: 10, flex: 1, minWidth: 60, background: "var(--c-bg-section)", borderRadius: 3, overflow: "hidden" }}>
      {parts.map(p => p.n > 0 && <span key={p.title} title={`${p.title}: ${p.n}`} style={{ width: `${(p.n / Math.max(max, 1)) * 100}%`, background: p.color }} />)}
    </span>
  )
}

function Line({ name, children, value }: { name: string; children: React.ReactNode; value: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", padding: "2px 0" }}>
      <span style={{ width: 130, flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={name}>{name}</span>
      {children}
      <span style={{ width: 56, textAlign: "right", color: "var(--c-text-muted)", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  )
}

/** ★ a ✗ u každé položky (jednotky, kruhy, specializace). */
function Likes({ kind, list }: { kind: "unit" | "circle" | "specialization"; list: Tally[] }) {
  const max = Math.max(...list.map(t => t.yes + t.no), 1)
  return (
    <section>
      <h3 style={h3}>{KIND_LABELS[kind]}</h3>
      {list.map(t => (
        <Line key={t.id} name={nameOf(kind, t.id)} value={`★${t.yes} ✗${t.no}`}>
          <Bar max={max} parts={[{ n: t.yes, color: YES, title: "Hodně chci" }, { n: t.no, color: NO, title: "Nechci" }]} />
        </Line>
      ))}
    </section>
  )
}

/** Nejžádanější a nejméně chtěné postavy jednoho druhu. */
function Ranking({ kind, list }: { kind: "adult" | "character"; list: Tally[] }) {
  const wanted = list.filter(t => t.yes > 0).slice(0, TOP)
  const unwanted = [...list].filter(t => t.no > 0).sort((a, b) => b.no - a.no || a.yes - b.yes).slice(0, TOP)
  const nobody = list.filter(t => t.yes === 0)
  const names = (ts: Tally[], n: (t: Tally) => number) => ts.length
    ? <ol style={{ margin: 0, paddingLeft: 20 }}>{ts.map(t => <li key={t.id}>{nameOf(kind, t.id)} <span style={{ color: "var(--c-text-muted)" }}>{n(t)}</span></li>)}</ol>
    : <span style={{ color: "var(--c-text-faint)" }}>—</span>
  return (
    <section style={{ fontSize: "0.85rem", lineHeight: 1.6 }}>
      <h3 style={h3}>{KIND_LABELS[kind]}</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div><div style={{ color: YES, fontWeight: 700 }}>★ Nejžádanější</div>{names(wanted, t => t.yes)}</div>
        <div><div style={{ color: NO, fontWeight: 700 }}>✗ Nejméně chtěné</div>{names(unwanted, t => t.no)}</div>
      </div>
      {nobody.length > 0 && nobody.length < list.length && (
        <p style={{ margin: "6px 0 0", color: "var(--c-text-muted)" }}>Bez jediné ★: {nobody.map(t => nameOf(kind, t.id)).join(", ")}</p>
      )}
    </section>
  )
}

export function PrihlaskyStats({ rows }: { rows: { createdAt: string; data: Prihlaska }[] }) {
  const s = useMemo(() => prihlaskyStats(rows, IDS), [rows])
  const runMax = Math.max(...Object.values(s.runs), 1)
  const teamMax = Math.max(...s.teams.map(t => t.yes + t.no), 1)
  const dayMax = Math.max(...s.perDay.map(d => d.count), 1)
  return (
    <details className="checks-box">
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Statistiky <span style={{ fontWeight: 400, color: "var(--c-text-muted)" }}>({s.total} přihlášek, bez smazaných)</span></summary>
      <div style={grid}>
        <section>
          <h3 style={h3}>Běhy a rod postav</h3>
          {RUN_CHOICES.map(r => (
            <Line key={r.value} name={r.label.split(",")[0]} value={s.runs[r.value]}>
              <Bar max={runMax} parts={GENDER_CHOICES.map(g => ({ n: s.genderByRun[r.value][g.value], color: GENDER_COLORS[g.value], title: g.label }))} />
            </Line>
          ))}
          <div style={{ display: "flex", gap: 12, fontSize: "0.78rem", color: "var(--c-text-muted)", marginTop: 6 }}>
            {GENDER_CHOICES.map(g => (
              <span key={g.value} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: GENDER_COLORS[g.value] }} />{g.label}
              </span>
            ))}
          </div>
        </section>
        <section>
          <h3 style={h3}>Přihlášky po dnech</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 70 }}>
            {s.perDay.map(d => (
              <span key={d.day} title={`${new Date(`${d.day}T12:00:00Z`).toLocaleDateString("cs-CZ")}: ${d.count}`}
                style={{ flex: 1, minWidth: 3, height: `${(d.count / dayMax) * 100}%`, minHeight: d.count ? 2 : 0, background: "var(--c-teal)", borderRadius: "2px 2px 0 0" }} />
            ))}
          </div>
          {s.perDay.length > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--c-text-muted)", marginTop: 4 }}>
              <span>{new Date(`${s.perDay[0].day}T12:00:00Z`).toLocaleDateString("cs-CZ")}</span>
              <span>max {dayMax} za den</span>
              <span>{new Date(`${s.perDay[s.perDay.length - 1].day}T12:00:00Z`).toLocaleDateString("cs-CZ")}</span>
            </div>
          )}
        </section>
        <Ranking kind="adult" list={s.prefs.adult} />
        <Ranking kind="character" list={s.prefs.character} />
        <section>
          <h3 style={h3}>Týmy</h3>
          {s.teams.map(t => (
            <Line key={t.id} name={nameOf("team", t.id)} value={`★${t.yes} ✗${t.no}`}>
              <Bar max={teamMax} parts={[{ n: t.yes, color: YES, title: "Hodně chci" }, { n: t.no, color: NO, title: "Nechci" }]} />
            </Line>
          ))}
          <p style={{ margin: "6px 0 0", fontSize: "0.78rem", color: "var(--c-text-muted)" }}>Součet ★ a ✗ postav týmu, k ★ se přičítá výběr týmu v kroku Tým.</p>
        </section>
        <Likes kind="unit" list={s.prefs.unit} />
        <Likes kind="circle" list={s.prefs.circle} />
        <Likes kind="specialization" list={s.prefs.specialization} />
      </div>
    </details>
  )
}
