import { sql } from "@/lib/db"
import { findActiveRunId } from "@/lib/runs"
import { idleGameState } from "@/lib/run-status"
import { ensureSetupColumns } from "@/lib/setup-schema"
import { requireAdmin } from "@/lib/admin-password"
import { requireGame } from "@/lib/game-auth"
import { ZKUSEBNA_HEADER } from "@/lib/zkusebna"

export const dynamic = "force-dynamic"

// Stav hry jen pro přihlášenou postavu (relace na povoleném zařízení),
// nebo pro Přípravu s heslem. Zkušebna vidí jen svůj zkušební běh.
export async function GET(req: Request) {
  let sessionRunId: number | null = null
  const zkusebna = req.headers.has(ZKUSEBNA_HEADER)
  if (!zkusebna && (req.headers.has("x-admin-password") || req.headers.has("x-admin-token"))) {
    const denied = await requireAdmin(req)
    if (denied) return denied
  } else {
    const { session, denied } = await requireGame("state")
    if (denied) return denied
    sessionRunId = session.runId
  }
  try {
    const runId = zkusebna ? sessionRunId : await findActiveRunId()
    await ensureSetupColumns()

    // Mimo hraní (žádný aktivní běh) jen seznam běhů a výchozí prázdný stav.
    if (runId === null) {
      const runs = await sql`SELECT id, name, is_active, created_at, to_char(starts_on, 'YYYY-MM-DD') AS starts_on, to_char(ends_on, 'YYYY-MM-DD') AS ends_on FROM runs WHERE NOT is_test ORDER BY id ASC`
      return Response.json(idleGameState(runs))
    }

    const [alarm, config, characterPoints, charState, circleMembers, teamUnits, pointLog, runs] =
      await Promise.all([
        sql`SELECT * FROM alarm_state WHERE run_id = ${runId} LIMIT 1`,
        sql`SELECT * FROM game_config WHERE run_id = ${runId} LIMIT 1`,
        sql`SELECT character_id, points FROM character_points WHERE run_id = ${runId}`,
        sql`SELECT character_id, kaichi_level, peer_point_pool, lesson_claimed_this_window, specialization, origin FROM character_state WHERE run_id = ${runId}`,
        sql`SELECT circle_id, character_id FROM circle_members WHERE run_id = ${runId}`,
        sql`SELECT team_id, unit_id, triplet FROM team_units WHERE run_id = ${runId} ORDER BY team_id`,
        sql`SELECT * FROM point_log WHERE run_id = ${runId} ORDER BY timestamp DESC LIMIT 200`,
        sql`SELECT id, name, is_active, created_at, to_char(starts_on, 'YYYY-MM-DD') AS starts_on, to_char(ends_on, 'YYYY-MM-DD') AS ends_on FROM runs WHERE NOT is_test ORDER BY id ASC`,
      ])

    return Response.json({
      activeRunId: runId,
      runs,
      alarm: alarm[0],
      config: config[0],
      characterPoints,
      charState,
      circleMembers,
      teamUnits,
      pointLog,
    })
  } catch (err) {
    console.error("[api/game-state]", err)
    return new Response("Server error", { status: 500 })
  }
}
