// Zkušebna: hra v odděleném zkušebním běhu (runs.is_test), ve které si organizátor
// projde rozhraní všech rolí. Vstup dává heslo Přípravy (cookie), roli určuje adresa
// /zkusebna/<postava>, takže vedle sebe může být otevřeno víc rolí najednou.
//
// Klient posílá postavu v hlavičce; server ji uzná jen s cookie Zkušebny a jen pro
// zkušební běh (lib/game-auth.ts). Přihlášení do ostré hry je na tom nezávislé.

export const ZKUSEBNA_HEADER = "x-akano-zkusebna"
export const ZKUSEBNA_RUN_NAME = "Zkušebna"

export const zkusebnaPath = (characterId: string) => `/zkusebna/${characterId}`

/** Postava z adresy Zkušebny, jinde null. */
export function zkusebnaCharacter(pathname: string): string | null {
  return /^\/zkusebna\/([A-Za-z0-9]+)\/?$/.exec(pathname)?.[1] ?? null
}

/** Hlavička pro herní API, když stránka běží ve Zkušebně; jinde null. */
export function zkusebnaHeaders(): Record<string, string> | null {
  const id = typeof window === "undefined" ? null : zkusebnaCharacter(window.location.pathname)
  return id ? { [ZKUSEBNA_HEADER]: id } : null
}

export const inZkusebna = () => zkusebnaHeaders() !== null

export const SITUATIONS = [
  { value: "zacatek",   label: "Začátek hry",     hint: "Všechno vynulované" },
  { value: "rozehrana", label: "Rozehraná hra",   hint: "Body, log, dary a různé čišiki" },
  { value: "hodina",    label: "Otevřít hodinu",  hint: "Okno pro body za hodinu na 30 minut" },
  { value: "alarm",     label: "Spustit alarm",   hint: "Zazní na všech otevřených rolích" },
  { value: "klid",      label: "Vypnout alarm a hodinu", hint: "Body a log zůstanou" },
] as const

export type Situation = (typeof SITUATIONS)[number]["value"]
export const isSituation = (v: unknown): v is Situation => SITUATIONS.some(s => s.value === v)
