import { createHash, randomBytes, randomInt } from "node:crypto"
import { cookies, headers } from "next/headers"
import { sql } from "@/lib/db"
import { CHARACTERS } from "@/lib/data"
import type { Role } from "@/lib/types"
import { ensureSetupColumns } from "@/lib/setup-schema"
import { ZKUSEBNA_HEADER } from "@/lib/zkusebna"
import {
  canDo, generateCodes, isLocked, isTerminalKind, sessionIdleExpired,
  type GameAction, type TerminalKind,
} from "@/lib/game-access"

// Přihlášení do hry na serveru. Pravidla (role, kódy, terminály) jsou
// v lib/game-access.ts; tady jsou tabulky a cookies.
//
// - game_terminals: povolená zařízení. Organizátor je povolí heslem Přípravy,
//   zařízení dostane cookie akano_terminal (jen otisk je v databázi).
// - game_sessions: přihlášení postavy na terminálu (cookie akano_hra). Platí jen
//   pro aktivní běh, na terminálu, který nebyl zrušený, a pro studenty jen do nečinnosti.
// - game_codes: kód každé postavy pro každý běh. V prohlížeči nikde nejsou.
// - Zkušebna (lib/zkusebna.ts) má vlastní cookie akano_zkusebna. Její relace platí jen
//   pro zkušební běh a za kteroukoli postavu; s ostrou hrou se nepotká.
// - auth_failures: špatné pokusy (kódy, heslo Přípravy) kvůli omezení hádání.

export const TERMINAL_COOKIE = "akano_terminal"
export const SESSION_COOKIE = "akano_hra"
export const ZKUSEBNA_COOKIE = "akano_zkusebna"

const TOKEN = /^[A-Za-z0-9_-]{43}$/
const newToken = () => randomBytes(32).toString("base64url")
const digest = (s: string) => createHash("sha256").update(s).digest("hex")

const cookieBase = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
})

let ready: Promise<unknown> | null = null

export function ensureGameAuthTables() {
  ready ??= (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS game_terminals (
        id SERIAL PRIMARY KEY,
        token_hash TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        kind TEXT NOT NULL,
        created_by TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        revoked_at TIMESTAMPTZ
      )`
    await sql`
      CREATE TABLE IF NOT EXISTS game_sessions (
        token_hash TEXT PRIMARY KEY,
        terminal_id INT REFERENCES game_terminals(id),
        character_id TEXT NOT NULL,
        run_id INT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    await sql`
      CREATE TABLE IF NOT EXISTS game_codes (
        run_id INT NOT NULL,
        character_id TEXT NOT NULL,
        code TEXT NOT NULL,
        code_norm TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (run_id, character_id),
        UNIQUE (run_id, code_norm)
      )`
    await sql`
      CREATE TABLE IF NOT EXISTS auth_failures (
        scope TEXT NOT NULL,
        key TEXT NOT NULL,
        attempt_hash TEXT NOT NULL,
        at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    await sql`CREATE INDEX IF NOT EXISTS auth_failures_lookup ON auth_failures (scope, key, at)`
  })().catch(err => { ready = null; throw err })
  return ready
}

const roleOf = (characterId: string): Role | null => CHARACTERS.find(c => c.id === characterId)?.role ?? null

// ── Omezení pokusů ─────────────────────────────────────────────────────

export async function tooManyFailures(scope: string, key: string, limit: { max: number; windowMin: number }): Promise<boolean> {
  await ensureGameAuthTables()
  const [r] = await sql`
    SELECT COUNT(DISTINCT attempt_hash)::int AS n FROM auth_failures
    WHERE scope = ${scope} AND key = ${key} AND at > NOW() - make_interval(mins => ${limit.windowMin})
  `
  return isLocked((r?.n as number) ?? 0, limit)
}

export async function recordFailure(scope: string, key: string, attempt: string): Promise<void> {
  await ensureGameAuthTables()
  await sql`INSERT INTO auth_failures (scope, key, attempt_hash) VALUES (${scope}, ${key}, ${digest(`${scope}:${attempt}`)})`
  if (Math.random() < 0.05) await sql`DELETE FROM auth_failures WHERE at < NOW() - INTERVAL '1 day'`
}

/** Adresa klienta za proxy Vercelu (pro omezení pokusů o heslo). */
export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local"
}

// ── Terminály ──────────────────────────────────────────────────────────

export type Terminal = { id: number; label: string; kind: TerminalKind }

/** Povolené zařízení podle cookie, nebo null. */
export async function currentTerminal(): Promise<Terminal | null> {
  const token = (await cookies()).get(TERMINAL_COOKIE)?.value
  if (!token || !TOKEN.test(token)) return null
  await ensureGameAuthTables()
  const [r] = await sql`SELECT id, label, kind FROM game_terminals WHERE token_hash = ${digest(token)} AND revoked_at IS NULL`
  if (!r || !isTerminalKind(r.kind)) return null
  return { id: r.id as number, label: r.label as string, kind: r.kind }
}

/** Povolí tohle zařízení (volat jen po ověření hesla Přípravy). */
export async function enrollTerminal(label: string, kind: TerminalKind, by: string | null): Promise<Terminal> {
  await ensureGameAuthTables()
  const token = newToken()
  const [r] = await sql`
    INSERT INTO game_terminals (token_hash, label, kind, created_by) VALUES (${digest(token)}, ${label}, ${kind}, ${by})
    RETURNING id
  `
  ;(await cookies()).set(TERMINAL_COOKIE, token, { ...cookieBase(), maxAge: 400 * 24 * 3600 })
  return { id: r.id as number, label, kind }
}

export type TerminalRow = Terminal & { createdAt: string; createdBy: string | null; revokedAt: string | null; sessions: number }

export async function listTerminals(): Promise<TerminalRow[]> {
  await ensureGameAuthTables()
  const rows = await sql`
    SELECT t.id, t.label, t.kind, t.created_at, t.created_by, t.revoked_at,
           (SELECT COUNT(*)::int FROM game_sessions s
             JOIN runs r ON r.id = s.run_id AND r.is_active = TRUE
             WHERE s.terminal_id = t.id) AS sessions
    FROM game_terminals t ORDER BY t.revoked_at IS NOT NULL, t.created_at DESC
  `
  return rows.map(r => ({
    id: r.id as number, label: r.label as string, kind: r.kind as TerminalKind,
    createdAt: new Date(r.created_at as string).toISOString(),
    createdBy: (r.created_by as string | null) ?? null,
    revokedAt: r.revoked_at ? new Date(r.revoked_at as string).toISOString() : null,
    sessions: r.sessions as number,
  }))
}

/** Zruší povolení zařízení a odhlásí všechny, kdo jsou na něm přihlášení. */
export async function revokeTerminal(id: number): Promise<boolean> {
  await ensureGameAuthTables()
  const rows = await sql`UPDATE game_terminals SET revoked_at = NOW() WHERE id = ${id} AND revoked_at IS NULL RETURNING id`
  await sql`DELETE FROM game_sessions WHERE terminal_id = ${id}`
  return rows.length > 0
}

// ── Relace ─────────────────────────────────────────────────────────────

export type GameSession = { characterId: string; role: Role; runId: number; terminalId: number | null }

/** Kdo je na tomhle zařízení přihlášený. null = nikdo, nebo relace už neplatí. */
export async function getGameSession(): Promise<GameSession | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token || !TOKEN.test(token)) return null
  await ensureGameAuthTables()
  const hash = digest(token)
  const [r] = await sql`
    SELECT s.character_id, s.run_id, s.terminal_id, s.last_seen_at, t.token_hash AS terminal_hash, t.revoked_at
    FROM game_sessions s
    JOIN runs r ON r.id = s.run_id AND r.is_active = TRUE
    LEFT JOIN game_terminals t ON t.id = s.terminal_id
    WHERE s.token_hash = ${hash}
  `
  if (!r) return null
  const terminalId = (r.terminal_id as number | null) ?? null
  if (terminalId !== null) {
    // Relace platí jen na zařízení, kde vznikla, a jen dokud je povolené.
    const terminalToken = store.get(TERMINAL_COOKIE)?.value
    if (r.revoked_at || !terminalToken || digest(terminalToken) !== r.terminal_hash) return null
  }
  const role = roleOf(r.character_id as string)
  if (!role) return null
  const lastSeen = new Date(r.last_seen_at as string)
  if (sessionIdleExpired(role, lastSeen, new Date())) {
    await sql`DELETE FROM game_sessions WHERE token_hash = ${hash}`
    return null
  }
  if (Date.now() - lastSeen.getTime() > 60_000) {
    await sql`UPDATE game_sessions SET last_seen_at = NOW() WHERE token_hash = ${hash}`
  }
  return { characterId: r.character_id as string, role, runId: r.run_id as number, terminalId }
}

/** Založí relaci a nastaví cookie; předchozí relaci na tomhle zařízení smaže. */
export async function startSession(characterId: string, runId: number, terminalId: number | null): Promise<void> {
  await ensureGameAuthTables()
  const store = await cookies()
  const old = store.get(SESSION_COOKIE)?.value
  if (old && TOKEN.test(old)) await sql`DELETE FROM game_sessions WHERE token_hash = ${digest(old)}`
  const token = newToken()
  await sql`
    INSERT INTO game_sessions (token_hash, terminal_id, character_id, run_id)
    VALUES (${digest(token)}, ${terminalId}, ${characterId}, ${runId})
  `
  // Bez maxAge: cookie zmizí se zavřením prohlížeče.
  store.set(SESSION_COOKIE, token, cookieBase())
}

export async function endSession(): Promise<void> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token && TOKEN.test(token)) {
    await ensureGameAuthTables()
    await sql`DELETE FROM game_sessions WHERE token_hash = ${digest(token)}`
  }
  store.delete(SESSION_COOKIE)
}

// ── Zkušebna ───────────────────────────────────────────────────────────

/** Pustí tenhle prohlížeč do Zkušebny (volat jen po ověření hesla Přípravy). */
export async function grantZkusebna(testRunId: number): Promise<void> {
  if (await zkusebnaRunId() === testRunId) return
  const token = newToken()
  await sql`INSERT INTO game_sessions (token_hash, terminal_id, character_id, run_id) VALUES (${digest(token)}, NULL, 'GM1', ${testRunId})`
  ;(await cookies()).set(ZKUSEBNA_COOKIE, token, cookieBase())
}

/** Zkušební běh, do kterého má tenhle prohlížeč přístup, nebo null. */
async function zkusebnaRunId(): Promise<number | null> {
  const token = (await cookies()).get(ZKUSEBNA_COOKIE)?.value
  if (!token || !TOKEN.test(token)) return null
  await Promise.all([ensureGameAuthTables(), ensureSetupColumns()])
  const [r] = await sql`
    SELECT s.run_id FROM game_sessions s JOIN runs r ON r.id = s.run_id AND r.is_test
    WHERE s.token_hash = ${digest(token)}
  `
  return (r?.run_id as number | undefined) ?? null
}

export const hasZkusebna = async () => (await zkusebnaRunId()) !== null

/** Relace Zkušebny za danou postavu. Nečinnost ji neukončí. */
export async function getZkusebnaSession(characterId: string): Promise<GameSession | null> {
  const role = roleOf(characterId)
  if (!role) return null
  const runId = await zkusebnaRunId()
  return runId === null ? null : { characterId, role, runId, terminalId: null }
}

/** Odhlásí všechny ze hry (všechna zařízení). */
export async function endAllSessions(): Promise<number> {
  await ensureGameAuthTables()
  const rows = await sql`DELETE FROM game_sessions RETURNING token_hash`
  return rows.length
}

/** Relace s oprávněním k akci, nebo odpověď 401/403. */
export async function requireGame(action: GameAction): Promise<
  { session: GameSession; denied: null } | { session: null; denied: Response }
> {
  try {
    // Hlavička Zkušebny vede vždy jen do zkušebního běhu, bez ní vždy jen do ostrého.
    const testAs = (await headers()).get(ZKUSEBNA_HEADER)
    const session = testAs !== null ? await getZkusebnaSession(testAs) : await getGameSession()
    if (!session) return { session: null, denied: new Response("Nejsi přihlášený do hry.", { status: 401 }) }
    if (!canDo(session.role, action)) return { session: null, denied: new Response("Na tohle tvoje postava nemá oprávnění.", { status: 403 }) }
    return { session, denied: null }
  } catch (err) {
    console.error("[requireGame]", err)
    return { session: null, denied: new Response("Server error", { status: 500 }) }
  }
}

// ── Kódy postav ────────────────────────────────────────────────────────

export type CodeRow = { characterId: string; code: string }

export async function listCodes(runId: number): Promise<CodeRow[]> {
  await ensureGameAuthTables()
  const rows = await sql`SELECT character_id, code FROM game_codes WHERE run_id = ${runId}`
  return rows.map(r => ({ characterId: r.character_id as string, code: r.code as string }))
}

/** Doplní chybějící kódy všem postavám běhu. Vrací, kolik jich přibylo. */
export async function ensureCodes(runId: number): Promise<number> {
  const existing = await listCodes(runId)
  const fresh = generateCodes(CHARACTERS.map(c => c.id), existing, () => randomInt(0, 1_000_000) / 1_000_000)
  for (const c of fresh) {
    await sql`
      INSERT INTO game_codes (run_id, character_id, code, code_norm) VALUES (${runId}, ${c.characterId}, ${c.code}, ${c.norm})
      ON CONFLICT DO NOTHING
    `
  }
  return fresh.length
}

/** Nastaví kód ručně. Vrací false, když už ho v běhu má jiná postava. */
export async function setCode(runId: number, characterId: string, code: string, norm: string): Promise<boolean> {
  await ensureGameAuthTables()
  const [clash] = await sql`SELECT character_id FROM game_codes WHERE run_id = ${runId} AND code_norm = ${norm} AND character_id <> ${characterId}`
  if (clash) return false
  await sql`
    INSERT INTO game_codes (run_id, character_id, code, code_norm) VALUES (${runId}, ${characterId}, ${code}, ${norm})
    ON CONFLICT (run_id, character_id) DO UPDATE SET code = EXCLUDED.code, code_norm = EXCLUDED.code_norm, updated_at = NOW()
  `
  // Starý kód neplatí, kdo se jím přihlásil, je venku.
  await sql`DELETE FROM game_sessions WHERE run_id = ${runId} AND character_id = ${characterId}`
  return true
}

export async function characterByCode(runId: number, norm: string): Promise<string | null> {
  await ensureGameAuthTables()
  const [r] = await sql`SELECT character_id FROM game_codes WHERE run_id = ${runId} AND code_norm = ${norm}`
  return (r?.character_id as string | undefined) ?? null
}
