import { CHARACTERS } from "@/lib/data"
import { findActiveRunId } from "@/lib/runs"
import { noActiveRun } from "@/lib/run-status"
import { characterByCode, currentTerminal, recordFailure, startSession, tooManyFailures } from "@/lib/game-auth"
import { LOGIN_LIMIT, normalizeCode, roleAllowedOnTerminal } from "@/lib/game-access"

export const dynamic = "force-dynamic"

const WRONG = "Neplatný kód. Zkontroluj zápis a zkus znovu."

// POST /api/hra/login { code } — přihlášení postavy kódem. Jen z povoleného
// zařízení, jen když běží běh, a s omezením špatných pokusů na zařízení.
export async function POST(req: Request) {
  try {
    const terminal = await currentTerminal()
    if (!terminal) return new Response("Tohle zařízení není povolené pro hru.", { status: 403 })
    const runId = await findActiveRunId()
    if (runId === null) return noActiveRun()

    const body = await req.json().catch(() => null) as { code?: unknown } | null
    const norm = normalizeCode(body?.code)
    if (!norm || norm.length > 40) return new Response(WRONG, { status: 401 })

    const key = `terminal:${terminal.id}`
    if (await tooManyFailures("login", key, LOGIN_LIMIT)) {
      return new Response(`Moc špatných pokusů. Zkus to za ${LOGIN_LIMIT.windowMin} minut, nebo zavolej organizátora.`, { status: 429 })
    }

    const characterId = await characterByCode(runId, norm)
    const role = characterId ? CHARACTERS.find(c => c.id === characterId)?.role : undefined
    // Kód role, která sem nepatří (GM na hráčském terminálu), je pro hráče stejně
    // neplatný jako překlep, ať terminál neprozradí, že kód existuje.
    if (!characterId || !role || !roleAllowedOnTerminal(role, terminal.kind)) {
      await recordFailure("login", key, norm)
      return new Response(WRONG, { status: 401 })
    }

    await startSession(characterId, runId, terminal.id)
    return Response.json({ characterId })
  } catch (err) {
    console.error("[hra/login]", err)
    return new Response("Server error", { status: 500 })
  }
}
