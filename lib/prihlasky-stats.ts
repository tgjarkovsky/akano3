// Statistiky přihlášek pro Přípravu: zájem o běhy a rody postav, oblíbenost
// postav, týmů, jednotek, kruhů a specializací a přihlášky po dnech.

import { RUN_CHOICES, GENDER_CHOICES, type Prihlaska, type RunChoice, type GenderChoice } from "./prihlaska.ts"

export const STAT_KINDS = ["adult", "character", "unit", "circle", "specialization"] as const
export type StatKind = typeof STAT_KINDS[number]

export type Tally = { id: string; yes: number; no: number }

export type PrihlaskyStats = {
  total: number
  runs: Record<RunChoice, number>
  genderByRun: Record<RunChoice, Record<GenderChoice, number>>
  /** seřazeno od nejvíc ★, při shodě od nejméně ✗ */
  prefs: Record<StatKind, Tally[]>
  /** kolikrát hráči vybrali tým v kroku Tým, od nejčastějšího */
  teams: { id: string; count: number }[]
  /** po dnech (pražský čas) od první přihlášky po poslední, včetně dnů bez přihlášky */
  perDay: { day: string; count: number }[]
}

type Input = { createdAt: string; data: Prihlaska }
export type StatIds = Record<StatKind | "team", readonly string[]>

const zeroBy = <K extends string, V>(keys: readonly { value: K }[], make: () => V) =>
  Object.fromEntries(keys.map(k => [k.value, make()])) as Record<K, V>

export const pragueDay = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Prague" })

function tallies(rows: readonly Input[], kind: StatKind, ids: readonly string[]): Tally[] {
  const out = new Map(ids.map(id => [id, { id, yes: 0, no: 0 }]))
  for (const { data } of rows) {
    for (const [id, v] of Object.entries(data.prefs[kind] ?? {})) {
      const t = out.get(id) ?? { id, yes: 0, no: 0 }
      t[v]++
      out.set(id, t)
    }
  }
  return [...out.values()].sort((a, b) => b.yes - a.yes || a.no - b.no)
}

function perDay(rows: readonly Input[]): PrihlaskyStats["perDay"] {
  if (!rows.length) return []
  const counts = new Map<string, number>()
  for (const r of rows) counts.set(pragueDay(r.createdAt), (counts.get(pragueDay(r.createdAt)) ?? 0) + 1)
  const days = [...counts.keys()].sort()
  const out: PrihlaskyStats["perDay"] = []
  // Poledne UTC, ať posun o den nerozhodí přechod na letní čas.
  for (let d = new Date(`${days[0]}T12:00:00Z`); ; d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.toISOString().slice(0, 10)
    out.push({ day, count: counts.get(day) ?? 0 })
    if (day >= days[days.length - 1]) return out
  }
}

export function prihlaskyStats(rows: readonly Input[], ids: StatIds): PrihlaskyStats {
  const runs = zeroBy(RUN_CHOICES, () => 0)
  const genderByRun = zeroBy(RUN_CHOICES, () => zeroBy(GENDER_CHOICES, () => 0))
  const teams = new Map(ids.team.map(id => [id, 0]))
  for (const { data: d } of rows) {
    runs[d.run]++
    if (d.genderPref in genderByRun[d.run]) genderByRun[d.run][d.genderPref]++
    if (d.paths.team) for (const t of Object.keys(d.team.picks)) teams.set(t, (teams.get(t) ?? 0) + 1)
  }
  return {
    total: rows.length,
    runs,
    genderByRun,
    prefs: Object.fromEntries(STAT_KINDS.map(k => [k, tallies(rows, k, ids[k])])) as Record<StatKind, Tally[]>,
    teams: [...teams].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count),
    perDay: perDay(rows),
  }
}
