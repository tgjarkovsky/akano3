import { requireAdmin } from "@/lib/admin-password"
import { CHARACTERS } from "@/lib/data"
import { sql } from "@/lib/db"
import { ensureSetupColumns } from "@/lib/setup-schema"
import { endAllSessions, ensureCodes, listCodes, listTerminals, revokeTerminal, setCode } from "@/lib/game-auth"
import { parseCustomCode } from "@/lib/game-access"

export const dynamic = "force-dynamic"

/** Id existujícího běhu, nebo null. */
async function existingRun(runId: unknown): Promise<number | null> {
  if (typeof runId !== "number" || !Number.isInteger(runId)) return null
  await ensureSetupColumns()
  const [r] = await sql`SELECT id FROM runs WHERE id = ${runId} AND NOT is_test`
  return r ? runId : null
}

// GET /api/priprava/pristup?runId= — kódy postav běhu a povolená zařízení.
export async function GET(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  try {
    const runId = await existingRun(Number(new URL(req.url).searchParams.get("runId")))
    if (runId === null) return new Response("Neznámý běh", { status: 404 })
    const [codes, terminals] = await Promise.all([listCodes(runId), listTerminals()])
    return Response.json({ codes, terminals }, { headers: { "Cache-Control": "no-store" } })
  } catch (err) {
    console.error("[priprava/pristup GET]", err)
    return new Response("Server error", { status: 500 })
  }
}

// POST /api/priprava/pristup
//   { action: "generate", runId }                 — doplní chybějící kódy
//   { action: "setCode", runId, characterId, code } — ruční kód jedné postavy
//   { action: "revokeTerminal", id }              — zruší povolení zařízení
//   { action: "logoutAll" }                       — odhlásí všechny ze hry
export async function POST(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  try {
    const body = await req.json().catch(() => null) as Record<string, unknown> | null
    switch (body?.action) {
      case "generate": {
        const runId = await existingRun(body.runId)
        if (runId === null) return new Response("Neznámý běh", { status: 404 })
        return Response.json({ added: await ensureCodes(runId) })
      }
      case "setCode": {
        const runId = await existingRun(body.runId)
        if (runId === null) return new Response("Neznámý běh", { status: 404 })
        if (!CHARACTERS.some(c => c.id === body.characterId)) return new Response("Neznámá postava", { status: 400 })
        const parsed = parseCustomCode(body.code)
        if (!parsed.ok) return new Response(parsed.error, { status: 400 })
        const ok = await setCode(runId, body.characterId as string, parsed.display, parsed.norm)
        if (!ok) return new Response("Tenhle kód už v běhu má jiná postava.", { status: 409 })
        return Response.json({ code: parsed.display })
      }
      case "revokeTerminal": {
        if (typeof body.id !== "number") return new Response("Chybí zařízení", { status: 400 })
        return (await revokeTerminal(body.id)) ? new Response(null, { status: 204 }) : new Response("Zařízení nenalezeno", { status: 404 })
      }
      case "logoutAll":
        return Response.json({ loggedOut: await endAllSessions() })
      default:
        return new Response("Neznámá akce", { status: 400 })
    }
  } catch (err) {
    console.error("[priprava/pristup POST]", err)
    return new Response("Server error", { status: 500 })
  }
}
