import { sql } from "@/lib/db"
import { requireGame } from "@/lib/game-auth"
import { ensureSetupColumns } from "@/lib/setup-schema"

// POST /api/broadcast { active } — zapne rozhlas pod přihlášenou postavou, nebo ho
// vypne. Vypnout ho smí kdokoli s tlačítkem, i když vysílání zapnul někdo jiný.
export async function POST(req: Request) {
  const { session, denied } = await requireGame("broadcast")
  if (denied) return denied
  try {
    const body = await req.json().catch(() => null) as { active?: unknown } | null
    if (typeof body?.active !== "boolean") return new Response("Neplatný stav rozhlasu", { status: 400 })
    await ensureSetupColumns()
    await sql`
      UPDATE game_config SET broadcast_by = ${body.active ? session.characterId : null}, updated_at = NOW()
      WHERE run_id = ${session.runId}
    `
    return new Response(null, { status: 204 })
  } catch (err) {
    console.error("[api/broadcast]", err)
    return new Response("Server error", { status: 500 })
  }
}
