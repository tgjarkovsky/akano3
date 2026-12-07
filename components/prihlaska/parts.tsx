"use client"

import React, { createContext, useContext, useId } from "react"
import { excerpt } from "@/lib/character-doc"
import { SpisText } from "@/components/spis/spis-text"
import { CIRCLE_ONLY_GENDER, prefOf, type Catalog, type CatalogEntry, type GenderChoice, type Pref, type PrefKind, type Prefs } from "@/lib/prihlaska"
import { adultGender, adultGenderMark, genderMark, onCard, type KindEntry } from "./draft"

// Sdílené kousky formuláře: kontext, trojstavová volba a karta s medailonkem.

export type PrCtx = {
  catalog: Catalog
  prefs: Prefs
  /** jaké postavy hráč chce hrát; ostatní se neukazují */
  genderPref: GenderChoice | ""
  setPref: (kind: PrefKind, id: string, v: Pref) => void
  openReader: (kind: PrefKind, id: string, list?: string[]) => void
  readOnly: boolean
}

export const PrContext = createContext<PrCtx | null>(null)

export function usePr(): PrCtx {
  const ctx = useContext(PrContext)
  if (!ctx) throw new Error("usePr must be inside PrContext")
  return ctx
}

// Symbol je jen pro oko; čtečka obrazovky by ho četla nahlas („černá hvězda“).
const OPTIONS: { v: Pref; icon?: string; label: string; cls: string }[] = [
  { v: "yes", icon: "★", label: "Hodně chci", cls: "pr-tri-yes" },
  { v: "ok", label: "Klidně", cls: "pr-tri-ok" },
  { v: "no", icon: "✕", label: "Nechci", cls: "pr-tri-no" },
]

export function Tri({ kind, id, name, where = "card" }: { kind: PrefKind; id: string; name: string; where?: string }) {
  const { prefs, setPref, readOnly } = usePr()
  const value = prefOf(prefs, kind, id)
  return (
    <div className="pr-tri" role="radiogroup" aria-label={`Zájem: ${name}`}>
      {OPTIONS.map(o => (
        <label key={o.v} className={o.cls}>
          <input type="radio" name={`${where}-${kind}-${id}`} value={o.v} checked={value === o.v} disabled={readOnly}
            onChange={() => setPref(kind, id, o.v)} />
          {o.icon && <span aria-hidden="true">{o.icon} </span>}{o.label}
        </label>
      ))}
    </div>
  )
}

export function Motto({ motto, inline }: { motto?: CatalogEntry["motto"]; inline?: boolean }) {
  if (!motto) return null
  const Tag = inline ? "span" : "p"
  return (
    <Tag className="pr-motto">
      {motto.jp && <span className="pr-motto-jp" lang="ja" aria-hidden="true">{motto.jp}</span>}
      {motto.text}
    </Tag>
  )
}

/** Proč postavu nejde vybrat: hráč chce hrát jen druhý gender. */
export const OffNote = ({ gender, circle }: { gender?: "m" | "f" | null; circle?: boolean }) =>
  <p className="pr-off-note">{circle ? `Kruh jen pro ${gender === "f" ? "ženské" : "mužské"} postavy` : `${gender === "f" ? "Ženská" : "Mužská"} postava`} · podle tvé volby jen ke čtení</p>

const ONLY: Record<string, string> = { f: "jen ženské postavy", m: "jen mužské postavy" }

/** Karta s výňatkem medailonku, štítky a volbou. Klik na jméno nebo výňatek otevře čtečku. */
export function PrefCard({ kind, entry, list, inactive, children }: {
  kind: PrefKind
  entry: KindEntry
  /** pořadí pro šipky ve čtečce */
  list: string[]
  /** postava mimo hráčovu volbu genderu: jen ke čtení, bez volby */
  inactive?: boolean
  children?: React.ReactNode
}) {
  const { catalog, prefs, openReader } = usePr()
  const excerptId = useId()
  const v = prefOf(prefs, kind, entry.id)
  // U studentských postav je tým v hlavičce sekce; štítek by se opakoval.
  const team = kind !== "character" && entry.teamId ? catalog.teams.find(t => t.id === entry.teamId) : undefined
  const gender = kind === "adult" ? adultGenderMark(entry) : genderMark(entry.gender)
  const genderWord = kind === "adult" ? entry.facts.find(([k]) => k === "Gender")?.[1] : entry.gender === "f" ? "dívka" : entry.gender === "m" ? "chlapec" : undefined
  const role = kind === "adult" ? entry.facts.find(([k]) => k === "Role")?.[1] : undefined
  const only = kind === "circle" ? CIRCLE_ONLY_GENDER[entry.id] : undefined
  const fixed = (entry.fixed ?? []).filter(f => onCard(f))
  // Specializace mají krátký popis, který se vejde celý; čtečku nepotřebují.
  const whole = kind === "specialization"
  const lead = excerpt(entry.body, 220) || entry.facts.filter(([k]) => k !== "Gender").map(([k, x]) => `${k}: ${x}`).join(" · ")
  const chips = (team || fixed.length > 0 || role || only) && (
    <div className="pr-chips">
      {team && <span className="pr-chip">{team.name}</span>}
      {role && <span className="pr-chip">{role}</span>}
      {only && <span className="pr-chip pr-chip-fixed">{ONLY[only]}</span>}
      {fixed.map(f => <span key={f} className="pr-chip pr-chip-fixed" title="Pevně dané"><span aria-hidden="true">◆ </span><span className="sr-only">Pevně dané: </span>{f}</span>)}
    </div>
  )
  const head = (
    <span className="pr-card-head">
      <span className="pr-name">{entry.name}</span>
      {gender && <span className="pr-gender" title={genderWord} aria-hidden="true">{gender}</span>}
      {genderWord && <span className="sr-only">, {genderWord}</span>}
    </span>
  )
  return (
    <article className={`pr-card${whole ? " pr-card-spec" : ""}${inactive ? " pr-card-off" : v === "yes" ? " pr-card-yes" : v === "no" ? " pr-card-no" : ""}`}>
      {whole ? <>
        {head}
        {chips}
        <Motto motto={entry.motto} />
        {(entry.facts.length > 0 || entry.body)
          ? <div className="pr-card-full">
              {entry.facts.length > 0 && <dl>{entry.facts.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>}
              {entry.body && <SpisText body={entry.body} />}
            </div>
          : <p className="pr-excerpt">Popis zatím chybí.</p>}
      </> : <>
        <button type="button" className="pr-card-open" onClick={() => openReader(kind, entry.id, list)} title="Číst celý medailonek"
          aria-label={`${entry.name}${genderWord ? `, ${genderWord}` : ""}: číst celý medailonek`} aria-describedby={excerptId}>
          {head}
          {kind !== "character" && <Motto motto={entry.motto} inline />}
          <span className="pr-excerpt" id={excerptId}>{lead || "Medailonek zatím chybí."}</span>
        </button>
        {chips}
      </>}
      {children}
      {inactive ? <OffNote gender={kind === "adult" ? adultGender(entry) : kind === "circle" ? only : entry.gender} circle={kind === "circle"} /> : <Tri kind={kind} id={entry.id} name={entry.name} />}
    </article>
  )
}
