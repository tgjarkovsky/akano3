// Kdo smí co ve hře: role, kódy postav a povolené terminály.
// Čistá logika bez databáze, ať jde testovat. Databázi drží lib/game-auth.ts.
//
// Do hry se přihlašuje jen z povoleného zařízení (terminálu), jen když běží běh,
// a kódem postavy, který zná jen server (tabulka game_codes, kódy pro každý běh).

import type { Role } from "./types.ts"

// ── Akce herního API a role, které je smí volat ─────────────────────────

export type GameAction =
  | "state"          // stav hry (polling)
  | "points"         // přidělení bodů
  | "pointsReverse"  // storno záznamu v logu
  | "kaichi"
  | "alarm"
  | "qr"
  | "lessonToggle"
  | "lessonClaim"
  | "gift"
  | "refillPool"
  | "wiki"           // knihovna podle vlastního kaichi
  | "wikiAnyKaichi"  // knihovna s libovolným stupněm (terminál Knihovny, GM)

const ALL: Role[] = ["gm", "teacher", "ruze", "student", "display", "library"]

const ALLOWED: Record<GameAction, readonly Role[]> = {
  state:         ALL,
  points:        ["gm", "teacher", "ruze"],
  pointsReverse: ["gm"],
  kaichi:        ["gm"],
  alarm:         ["gm", "teacher"],
  qr:            ["gm"],
  lessonToggle:  ["gm"],
  lessonClaim:   ["student", "ruze"],
  gift:          ["student", "ruze"],
  refillPool:    ["gm"],
  wiki:          ["gm", "teacher", "ruze", "student", "library"],
  wikiAnyKaichi: ["gm", "library"],
}

export function canDo(role: Role, action: GameAction): boolean {
  return ALLOWED[action].includes(role)
}

// ── Terminály ───────────────────────────────────────────────────────────

/** hraci = jen studenti a Růže; organizatori = všechny role (GM, učitelé, obrazovky, Knihovna). */
export type TerminalKind = "hraci" | "organizatori"

export const TERMINAL_KINDS: { value: TerminalKind; label: string; hint: string }[] = [
  { value: "hraci",        label: "Hráčský",        hint: "Přihlásí se jen studenti a Růže." },
  { value: "organizatori", label: "Organizátorský", hint: "Přihlásí se kdokoli, i GM, učitelé, obrazovky a Knihovna." },
]

export const isTerminalKind = (v: unknown): v is TerminalKind => v === "hraci" || v === "organizatori"

export function roleAllowedOnTerminal(role: Role, kind: TerminalKind | null): boolean {
  // Bez terminálu (null) vzniká jen relace Velína z Přípravy s heslem.
  if (kind === null || kind === "organizatori") return true
  return role === "student" || role === "ruze"
}

export const TERMINAL_LABEL_MAX = 60

/** Název terminálu, nebo chyba. */
export function parseTerminalLabel(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  const value = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : ""
  if (!value) return { ok: false, error: "Napiš název zařízení, třeba „Jídelna 1“." }
  if (value.length > TERMINAL_LABEL_MAX) return { ok: false, error: `Název je moc dlouhý (nejvýš ${TERMINAL_LABEL_MAX} znaků).` }
  return { ok: true, value }
}

// ── Odhlášení na sdílených terminálech ─────────────────────────────────

/** Za jak dlouho bez dotyku se student nebo Růže na terminálu sami odhlásí. */
export const CLIENT_IDLE_LOGOUT_MS = 5 * 60_000
/** Relace studenta nebo Růže bez jediného požadavku (zavřená záložka) na serveru vyprší. */
export const SERVER_IDLE_MS = 20 * 60_000

export const logsOutWhenIdle = (role: Role) => role === "student" || role === "ruze"

export function sessionIdleExpired(role: Role, lastSeen: Date, now: Date): boolean {
  return logsOutWhenIdle(role) && now.getTime() - lastSeen.getTime() > SERVER_IDLE_MS
}

// ── Kódy postav ────────────────────────────────────────────────────────
// Slovo + dvojčíslí (SOVA-47): dá se zapamatovat a nejde odvodit od kódů
// ostatních. Psaní je tolerantní: velikost písmen, diakritika, mezery
// a pomlčky nehrají roli („sova 47“ = „SOVA-47“).

export const CODE_WORDS = [
  "SOVA", "VLK", "LISKA", "ZAJIC", "JELEN", "SRNA", "KUNA", "VYDRA", "BOBR", "JEZEK",
  "KOS", "DROZD", "SYKORA", "VRANA", "HAVRAN", "OREL", "SOKOL", "JESTRAB", "VOLAVKA", "LABUT",
  "KACHNA", "RYS", "LOS", "TYGR", "LEV", "PANDA", "ZEBRA", "SLON", "KRAB", "DELFIN",
  "TULEN", "MROZ", "TUCNAK", "JERAB", "VEVERKA", "KAPR", "STIKA", "PSTRUH", "MOTYL", "VCELA",
  "DUB", "BUK", "LIPA", "JASAN", "JAVOR", "BRIZA", "SMRK", "MODRIN", "TIS", "OLSE",
  "MECH", "KAMEN", "SKALA", "HORA", "REKA", "POTOK", "JEZERO", "OSTROV", "MLHA", "DEST",
  "SNIH", "BLESK", "HROM", "DUHA", "MESIC", "SLUNCE", "HVEZDA", "KOMETA", "VITR", "OHEN",
  "LED", "PISEK", "JANTAR", "OPAL", "RUBIN", "SAFIR", "PERLA", "MED", "CAJ", "RYZE",
  "SAKURA", "BAMBUS", "LOTOS", "LUCERNA", "KOMPAS", "KOTVA", "MAJAK", "PLACHTA", "VESLO", "LUK",
  "STIT", "ZVON", "BUBEN", "FLETNA", "KLIC", "ZAMEK", "MOST", "VEZ", "BRANA", "STEZKA",
] as const

/** Velká písmena bez diakritiky, jen písmena a číslice. */
export function normalizeCode(raw: unknown): string {
  if (typeof raw !== "string") return ""
  return raw.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]/g, "")
}

/** Jak se kód ukazuje a tiskne: velká písmena bez diakritiky, mezery jako pomlčky. */
export function displayCode(raw: string): string {
  return raw.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().trim()
    .replace(/[^A-Z0-9 -]/g, "").replace(/[\s-]+/g, "-").replace(/^-|-$/g, "")
}

export const CODE_MIN = 4
export const CODE_MAX = 20

/** Kód, který zadá organizátor ručně. Vrací tvar k zobrazení a normalizovaný klíč. */
export function parseCustomCode(raw: unknown): { ok: true; display: string; norm: string } | { ok: false; error: string } {
  if (typeof raw !== "string") return { ok: false, error: "Kód chybí." }
  const display = displayCode(raw)
  const norm = normalizeCode(display)
  if (norm.length < CODE_MIN) return { ok: false, error: `Kód musí mít aspoň ${CODE_MIN} písmen nebo číslic.` }
  if (norm.length > CODE_MAX) return { ok: false, error: `Kód je moc dlouhý (nejvýš ${CODE_MAX} písmen a číslic).` }
  if (!/[0-9]/.test(norm) || !/[A-Z]/.test(norm)) return { ok: false, error: "Kód musí mít písmena i číslice, třeba SOVA-47." }
  return { ok: true, display, norm }
}

/**
 * Doplní kódy postavám, které ho ještě nemají. Každá postava dostane jiné slovo
 * než ostatní v běhu (dokud slova stačí), číslo je 10–99. random() vrací [0, 1).
 */
export function generateCodes(
  characterIds: string[],
  existing: { characterId: string; code: string }[],
  random: () => number,
): { characterId: string; code: string; norm: string }[] {
  const has = new Set(existing.map(e => e.characterId))
  const takenNorm = new Set(existing.map(e => normalizeCode(e.code)))
  const usedWords = new Set(existing.map(e => displayCode(e.code).split("-")[0]))
  const out: { characterId: string; code: string; norm: string }[] = []
  for (const id of characterIds) {
    if (has.has(id)) continue
    const free = CODE_WORDS.filter(w => !usedWords.has(w))
    const pool = free.length ? free : [...CODE_WORDS]
    for (let attempt = 0; attempt < 1000; attempt++) {
      const word = pool[Math.floor(random() * pool.length)]
      const code = `${word}-${10 + Math.floor(random() * 90)}`
      const norm = normalizeCode(code)
      if (takenNorm.has(norm)) continue
      takenNorm.add(norm)
      usedWords.add(word)
      out.push({ characterId: id, code, norm })
      break
    }
  }
  return out
}

// ── Omezení pokusů ─────────────────────────────────────────────────────
// Počítají se různé špatné pokusy, ne opakování stejného překlepu (a ne stará
// uložená hesla, která se posílají znovu a znovu).

export const LOGIN_LIMIT = { max: 5, windowMin: 10 }
export const ADMIN_LIMIT = { max: 10, windowMin: 10 }

export const isLocked = (distinctFailures: number, limit: { max: number }) => distinctFailures >= limit.max
