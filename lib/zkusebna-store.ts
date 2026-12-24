import { sql } from "@/lib/db"
import { ALARM_COLORS } from "@/lib/constants"
import { CHARACTERS, CIRCLES, UNITS } from "@/lib/data"
import { findTemplateRunId } from "@/lib/runs"
import { ensureSetupColumns } from "@/lib/setup-schema"
import { ZKUSEBNA_RUN_NAME, type Situation } from "@/lib/zkusebna"
import { playedGame } from "@/lib/zkusebna-game"

// Zkušební běh v databázi. Je nejvýš jeden (runs.is_test, jedinečný index) a nikdy
// není aktivní. Všechny zápisy tady jdou jen do běhu, který vrátí testRunId().

export async function testRunId(): Promise<number | null> {
  await ensureSetupColumns()
  const [r] = await sql`SELECT id FROM runs WHERE is_test LIMIT 1`
  return (r?.id as number | undefined) ?? null
}

/** Zkušební běh; při prvním vstupu se založí a naplní rozehranou hrou. */
export async function ensureTestRun(): Promise<number> {
  const existing = await testRunId()
  if (existing !== null) return existing
  const [created] = await sql`
    INSERT INTO runs (name, is_active, is_test) VALUES (${ZKUSEBNA_RUN_NAME}, FALSE, TRUE)
    ON CONFLICT (is_test) WHERE is_test DO NOTHING RETURNING id
  `
  if (!created) return (await testRunId())!
  await setSituation("rozehrana")
  return created.id as number
}

export async function setSituation(situation: Situation): Promise<void> {
  const runId = await testRunId()
  if (runId === null) throw new Error("Zkušební běh neexistuje")
  if (situation === "zacatek" || situation === "rozehrana") return resetRun(runId, situation === "rozehrana")
  if (situation === "hodina") {
    await sql.transaction([
      sql`UPDATE game_config SET lesson_window_active = true, lesson_window_end = NOW() + INTERVAL '30 minutes', updated_at = NOW() WHERE run_id = ${runId}`,
      sql`UPDATE character_state SET lesson_claimed_this_window = false WHERE run_id = ${runId}`,
    ])
    return
  }
  if (situation === "alarm") {
    await sql`UPDATE alarm_state SET active = true, type = 'evacuation', message = 'Zkouška alarmu', color = ${ALARM_COLORS.evacuation}, updated_at = NOW() WHERE run_id = ${runId}`
    return
  }
  await sql.transaction([
    sql`UPDATE alarm_state SET active = false, updated_at = NOW() WHERE run_id = ${runId}`,
    sql`UPDATE game_config SET lesson_window_active = false, lesson_window_end = null, broadcast_by = null, updated_at = NOW() WHERE run_id = ${runId}`,
  ])
}

/** Smaže stav zkušebního běhu a postaví ho znovu. Rozvržení bere z aktivního, jinak posledního běhu. */
async function resetRun(runId: number, played: boolean): Promise<void> {
  const from = await findTemplateRunId()
  const [unitRows, circleRows, stateRows] = await Promise.all([
    sql`SELECT team_id, unit_id, triplet FROM team_units WHERE run_id = ${from}`,
    sql`SELECT circle_id, character_id FROM circle_members WHERE run_id = ${from}`,
    sql`SELECT character_id, specialization, origin FROM character_state WHERE run_id = ${from}`,
  ])
  // Bez rozvržení (úplně první běh) platí výchozí z lib/data.ts.
  const units = unitRows.length
    ? unitRows.map(r => ({ teamId: r.team_id as string, unitId: r.unit_id as string, triplet: (r.triplet as string | null) ?? null }))
    : UNITS.flatMap(u => u.teamIds.map(teamId => ({ teamId, unitId: u.id, triplet: null })))
  const circles = circleRows.length
    ? circleRows.map(r => ({ circleId: r.circle_id as string, characterId: r.character_id as string }))
    : CIRCLES.flatMap(c => c.memberIds.map(characterId => ({ circleId: c.id, characterId })))
  const setup = new Map(stateRows.map(r => [r.character_id as string, r]))

  const teamUnits = Object.fromEntries(units.map(u => [u.teamId, u.unitId]))
  const circleMembers: Record<string, string[]> = {}
  for (const c of circles) (circleMembers[c.circleId] ??= []).push(c.characterId)
  const game = played ? playedGame(new Date(), { teamUnits, circleMembers }) : null
  const players = CHARACTERS.filter(c => c.role === "student" || c.role === "ruze")

  await sql.transaction([
    sql`DELETE FROM point_log        WHERE run_id = ${runId}`,
    sql`DELETE FROM character_points WHERE run_id = ${runId}`,
    sql`DELETE FROM character_state  WHERE run_id = ${runId}`,
    sql`DELETE FROM team_units       WHERE run_id = ${runId}`,
    sql`DELETE FROM circle_members   WHERE run_id = ${runId}`,
    sql`DELETE FROM alarm_state      WHERE run_id = ${runId}`,
    sql`DELETE FROM game_config      WHERE run_id = ${runId}`,
    sql`INSERT INTO alarm_state (run_id, active, type, message, color) VALUES (${runId}, false, 'evacuation', '', '#c0392b')`,
    sql`INSERT INTO game_config (run_id, lesson_window_active, lesson_window_end) VALUES (${runId}, false, null)`,
    ...units.map(u => sql`INSERT INTO team_units (team_id, unit_id, triplet, run_id) VALUES (${u.teamId}, ${u.unitId}, ${u.triplet}, ${runId})`),
    ...circles.map(c => sql`INSERT INTO circle_members (circle_id, character_id, run_id) VALUES (${c.circleId}, ${c.characterId}, ${runId})`),
    ...players.map(c => sql`INSERT INTO character_points (character_id, run_id, points) VALUES (${c.id}, ${runId}, ${game?.points[c.id] ?? 0})`),
    // Začátek hry = stejné výchozí hodnoty jako nový běh (app/api/runs/route.ts).
    ...CHARACTERS.map(c => sql`
      INSERT INTO character_state (character_id, run_id, kaichi_level, peer_point_pool, lesson_claimed_this_window, specialization, origin)
      VALUES (${c.id}, ${runId}, ${game ? c.kaichiLevel : 0}, ${game?.pools[c.id] ?? 20}, false, ${setup.get(c.id)?.specialization ?? null}, ${setup.get(c.id)?.origin ?? null})
    `),
    ...(game?.log ?? []).map(e => sql`
      INSERT INTO point_log (id, run_id, timestamp, source_role, source_character_id, target_type, target_id, resolved_team_ids, resolved_character_ids, amount, action_type, note)
      VALUES (${`PE${crypto.randomUUID()}`}, ${runId}, ${e.timestamp.toISOString()}, ${e.sourceRole}, ${e.sourceCharacterId}, ${e.targetType}, ${e.targetId},
              ${e.resolvedTeamIds}, ${e.resolvedCharacterIds}, ${e.amount}, ${e.actionType}, ${e.note ?? null})
    `),
  ])
}
