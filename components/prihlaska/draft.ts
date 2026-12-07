import { CIRCLE_ONLY_GENDER, emptyPrefs, fitsGender, showsOtherCharacters, type Catalog, type CatalogEntry, type Prefs, type PrefKind, type Prihlaska, type RunChoice, type SubstituteChoice, type NewsletterChoice, type GenderChoice } from "@/lib/prihlaska"

// Rozpracovaná přihláška v prohlížeči. Na rozdíl od uložené smí mít prázdné
// volby; doplní je hráč, kontroluje server (lib/prihlaska.ts).

export type Draft = {
  firstName: string
  lastName: string
  nickname: string
  email: string
  phone: string
  adult: boolean | null
  run: RunChoice | ""
  substitute: SubstituteChoice | ""
  newsletter: NewsletterChoice | ""
  paths: { adult: boolean; team: boolean; student: boolean }
  genderPref: GenderChoice | ""
  /** picks: tým → postava, kterou bych v něm hrál(a) */
  team: { mates: string; solo: boolean | null; picks: Record<string, string> }
  prefs: Prefs
  visionImpaired: boolean
  noRomance: boolean
  noteCasting: string
  noteOrg: string
  /** citlivá odpověď, posílá se jen s novou přihláškou (lib/avoid-note.ts) */
  avoid: string
  consent: boolean
  sensitiveOk: boolean
}

export const emptyDraft = (): Draft => ({
  firstName: "", lastName: "", nickname: "", email: "", phone: "",
  adult: null, run: "", substitute: "", newsletter: "",
  paths: { adult: false, team: false, student: false },
  genderPref: "",
  team: { mates: "", solo: null, picks: {} },
  prefs: emptyPrefs(),
  visionImpaired: false, noRomance: false, noteCasting: "", noteOrg: "", avoid: "", consent: false, sensitiveOk: false,
})

export const draftOf = (p: Prihlaska): Draft => ({
  ...p, adult: true, avoid: "", noRomance: p.noRomance === true, consent: p.consent === true, sensitiveOk: p.sensitiveOk === true, genderPref: p.genderPref ?? "any",
  team: { mates: p.team.mates, solo: p.paths.team ? p.team.solo : null, picks: { ...p.team.picks } },
})

/** Obnoví koncept z localStorage; neznámý tvar zahodí. */
export function restoreDraft(raw: string | null): Draft | null {
  if (!raw) return null
  try {
    const d = JSON.parse(raw) as Partial<Draft>
    const base = emptyDraft()
    return {
      ...base, ...d,
      paths: { ...base.paths, ...d.paths },
      // starší koncepty mohly mít tým bez postavy (prázdný řetězec)
      team: { ...base.team, ...d.team, picks: Object.fromEntries(Object.entries(d.team?.picks ?? {}).filter(([, c]) => c)) },
      prefs: { ...base.prefs, ...d.prefs },
    }
  } catch {
    return null
  }
}

export type StepId = "uvod" | "udaje" | "cesta" | "dospeli" | "tym" | "postavy" | "prvky" | "citliva" | "souhrn"

export const STEPS: { id: StepId; label: string; when?: (d: Draft) => boolean }[] = [
  { id: "uvod", label: "Úvod" },
  { id: "udaje", label: "Údaje" },
  { id: "cesta", label: "Za co se hlásíš" },
  { id: "dospeli", label: "Dospělí", when: d => d.paths.adult },
  { id: "tym", label: "Tým", when: d => d.paths.team },
  { id: "postavy", label: "Studentské postavy", when: showsCharacters },
  { id: "prvky", label: "Jednotky a kruhy", when: d => d.paths.student || d.paths.team },
  { id: "citliva", label: "Citlivá témata" },
  { id: "souhrn", label: "Souhrn" },
]

export function showsCharacters(d: Draft): boolean { return showsOtherCharacters(d.paths, d.team) }

export const activeSteps = (d: Draft) => STEPS.filter(s => !s.when || s.when(d))
export const isStepId = (v: string): v is StepId => STEPS.some(s => s.id === v)

/** Co v kroku chybí, aby šlo pokračovat, a pole (CSS selektor), na které skočí fokus.
 *  Kontroly obsahu voleb dělá až server. */
export type StepProblem = { msg: string; field: string }

export function stepProblem(step: StepId, d: Draft): StepProblem | null {
  const p = (msg: string, field: string) => ({ msg, field })
  if (step === "udaje") {
    if (!d.firstName.trim() || !d.lastName.trim()) return p("Vyplň jméno a příjmení.", d.firstName.trim() ? "#pr-lastName" : "#pr-firstName")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return p("Vyplň platný e-mail.", "#pr-email")
    if (!/^\+?\d[\d ()-]{5,24}$/.test(d.phone.trim())) return p("Vyplň telefon.", "#pr-phone")
    if (!d.run) return p("Vyber běh.", 'input[name="run"]')
    if (!d.substitute) return p("Vyber, jak dlouho chceš být na náhradnickém seznamu.", 'input[name="substitute"]')
    if (!d.newsletter) return p("Odpověz na otázku o newsletteru.", 'input[name="newsletter"]')
    if (d.adult !== true) return p("Potvrď, že ti v době hry bude aspoň 18 let.", "#pr-adult")
    if (!d.consent) return p("Potvrď souhlas se zpracováním osobních údajů.", "#pr-consent")
  }
  if (step === "citliva" && !d.sensitiveOk) return p("Potvrď, že sis přečetl(a) citlivá témata a nevadí ti.", "#pr-sensitiveOk")
  if (step === "cesta") {
    if (!d.paths.adult && !d.paths.team && !d.paths.student) return p("Vyber, za co se hlásíš.", ".pr-path input")
    if (!d.genderPref) return p("Vyber, jaké postavy chceš hrát.", 'input[name="genderPref"]')
  }
  if (step === "tym") {
    if (!d.team.mates.trim()) return p("Napiš, s kým se hlásíš.", "#pr-mates")
    if (d.team.solo === null && !d.paths.student) return p("Vyber, co když vylosují jen tebe.", 'input[name="solo"]')
    const picks = Object.values(d.team.picks)
    if (picks.length === 0) return p("Vyber aspoň jeden tým: klikni na postavu, kterou bys v něm hrál(a).", ".pr-who input:not(:disabled)")
  }
  return null
}

export const stepError = (step: StepId, d: Draft): string | null => stepProblem(step, d)?.msg ?? null

export type KindEntry = CatalogEntry & { gender?: "m" | "f" | null; teamId?: string; fixed?: string[] }

export function entriesOf(c: Catalog, kind: PrefKind): KindEntry[] {
  switch (kind) {
    case "adult": return c.adults
    case "character": return c.characters
    case "unit": return c.units
    case "circle": return c.circles
    case "specialization": return c.specializations
    case "origin": return c.origins
  }
}

export const KIND_ONE: Record<PrefKind, string> = {
  adult: "Dospělá postava",
  character: "Studentská postava",
  unit: "Jednotka",
  circle: "Kruh",
  specialization: "Specializace",
  origin: "Původ",
}

/** Postavy a dospělí, které hráč podle volby rodu uvidí. */
export function visibleEntries(c: Catalog, kind: PrefKind, pref: Draft["genderPref"]): KindEntry[] {
  const all = entriesOf(c, kind)
  if (kind === "character") return all.filter(e => fitsGender(pref, e.gender))
  if (kind === "adult") return all.filter(e => fitsGender(pref, adultGender(e)))
  // kruh jen pro druhý rod (J-pop, Rituální) hráč nedostane
  if (kind === "circle") return all.filter(e => fitsGender(pref, CIRCLE_ONLY_GENDER[e.id]))
  return all
}
const ADULT_GENDER: Record<string, "m" | "f"> = { muž: "m", žena: "f" }
/** Gender dospělé postavy z medailonku („Gender: muž“); nebinární = null. */
export const adultGender = (e: CatalogEntry): "m" | "f" | null => ADULT_GENDER[e.facts.find(([k]) => k === "Gender")?.[1] ?? ""] ?? null

/** Volby jen pro to, co hráč vidí; skryté postavy a dospělí se neodešlou. */
export function visiblePrefs(c: Catalog, d: Draft): Draft["prefs"] {
  const keep = (kind: "adult" | "character" | "circle") => {
    const ids = new Set(visibleEntries(c, kind, d.genderPref).map(e => e.id))
    return Object.fromEntries(Object.entries(d.prefs[kind]).filter(([id]) => ids.has(id)))
  }
  return { ...d.prefs, adult: keep("adult"), character: keep("character"), circle: keep("circle"), origin: {} }
}

/** Pevně daný prvek, který patří na kartu; původ je jen v detailu postavy. */
export const onCard = (fixed: string) => !fixed.startsWith("původ ")

/** Gender jako symbol: ♀ žena/dívka, ♂ muž/chlapec, ⚲ nebinární. */
/** Gender slovem pro čtečky obrazovky (vedle symbolu ♂/♀). */
export const genderWord = (g: "m" | "f" | "n" | null | undefined) => (g === "f" ? "dívka" : g === "m" ? "chlapec" : g === "n" ? "nebinární" : "")
export const genderMark = (g: "m" | "f" | "n" | null | undefined) => (g === "f" ? "♀" : g === "m" ? "♂" : g === "n" ? "⚲" : "")
export const adultGenderMark = (e: CatalogEntry) => genderMark(adultGender(e) ?? (e.facts.some(([k]) => k === "Gender") ? "n" : null))
