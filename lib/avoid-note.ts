import { verifyPassword } from "./password-hash.ts"

// Odpověď na otázku „S kým bys na hře nechtěl(a) bližší kontakt nebo vztah?“.
// Drží se mimo data přihlášky (sloupec prihlasky.avoid_note): nejde do zálohy
// v Sheetu, do CSV ani hráči zpět přes odkaz na úpravy. Příprava ji uvidí
// jen s dodatečným heslem v hlavičce x-avoid-password (encodeURIComponent).

export const AVOID_MAX = 2000

const AVOID_HASH = "scrypt$16384$8$1$n3uvLAdllhWtKzrMkESLMg==$uDacFjulESrpYXxpHecU564+st+hc3kloBipui0k+esX8Kt2Xjv/Puhug4gwxuZzcLHXGwLPBhbtBoTjhy4USg=="

/** Odpověď z těla odeslané přihlášky; cokoli jiného než text je prázdná odpověď. */
export const parseAvoidNote = (raw: unknown): string =>
  typeof raw === "string" ? raw.trim().slice(0, AVOID_MAX) : ""

export async function checkAvoidPassword(req: Request, hash = AVOID_HASH): Promise<boolean> {
  const encoded = req.headers.get("x-avoid-password")
  if (!encoded) return false
  try {
    return await verifyPassword(decodeURIComponent(encoded), hash)
  } catch {
    return false
  }
}
