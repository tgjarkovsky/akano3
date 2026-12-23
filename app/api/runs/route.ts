import { sql } from "@/lib/db"
import { CHARACTERS } from "@/lib/data"
import { findTemplateRunId } from "@/lib/runs"
import { ensureSetupColumns } from "@/lib/setup-schema"
import { requireAdmin } from "@/lib/admin-password"
import { ensureCodes } from "@/lib/game-auth"
import { isIsoDate } from "@/lib/character-doc"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    await ensureSetupColumns()
    const runs = await sql`SELECT id, name, is_active, created_at, to_char(starts_on, 'YYYY-MM-DD') AS starts_on, to_char(ends_on, 'YYYY-MM-DD') AS ends_on FROM runs WHERE NOT is_test ORDER BY id ASC`
    return Response.json(runs)
  } catch (err) {
    console.error("[api/runs GET]", err)
    return new Response("Server error", { status: 500 })
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  try {
    const { name, startsOn, endsOn } = await req.json() as { name: string; startsOn?: string; endsOn?: string }
    if (!name?.trim()) return new Response("Název je povinný", { status: 400 })
    const dates = checkDates(startsOn, endsOn)
    if (typeof dates === "string") return new Response(dates, { status: 400 })

    // Rozvržení se přebírá z aktivního běhu, mimo hraní z posledního založeného.
    // Úplně první běh (žádný předchozí) začíná bez rozvržení.
    const oldRunId = await findTemplateRunId()
    await ensureSetupColumns()

    // Copy team→unit mapping (včetně trojice A/B) from current run
    const teamUnitRows = oldRunId === null ? [] : await sql`
      SELECT team_id, unit_id, triplet FROM team_units WHERE run_id = ${oldRunId}
    ` as { team_id: string; unit_id: string; triplet: string | null }[]

    const [newRun] = await sql`
      INSERT INTO runs (name, is_active, starts_on, ends_on)
      VALUES (${name.trim()}, FALSE, ${dates.startsOn}, ${dates.endsOn}) RETURNING id
    `
    const newRunId = newRun.id as number

    // Obsazení postav (specializace, původ, kruhy) se přebírá jako výchozí bod
    const prevStateRows = oldRunId === null ? [] : await sql`
      SELECT character_id, specialization, origin FROM character_state WHERE run_id = ${oldRunId}
    ` as { character_id: string; specialization: string | null; origin: string | null }[]
    const prevState = new Map(prevStateRows.map(r => [r.character_id, r]))
    const circleRows = oldRunId === null ? [] : await sql`
      SELECT circle_id, character_id FROM circle_members WHERE run_id = ${oldRunId}
    ` as { circle_id: string; character_id: string }[]

    // Rozdělení rolí jednotek (lib/role-holders.ts) taky
    const holderRows = oldRunId === null ? [] : await sql`
      SELECT role_id, character_id FROM role_holders WHERE run_id = ${oldRunId}
    ` as { role_id: number; character_id: string }[]

    const pointChars = CHARACTERS.filter(c => c.role === "student" || c.role === "ruze")

    await sql.transaction([
      // Body: 0 pro všechny hráče (týmový součet se dopočítá)
      ...pointChars.map(c =>
        sql`INSERT INTO character_points (character_id, run_id, points) VALUES (${c.id}, ${newRunId}, 0)`
      ),
      // Stav postav: výchozí hodnoty
      ...CHARACTERS.map(c =>
        sql`
          INSERT INTO character_state (character_id, run_id, kaichi_level, peer_point_pool, lesson_claimed_this_window, specialization, origin)
          VALUES (${c.id}, ${newRunId}, 0, 20, false, ${prevState.get(c.id)?.specialization ?? null}, ${prevState.get(c.id)?.origin ?? null})
        `
      ),
      // Alarm
      sql`INSERT INTO alarm_state (run_id, active, type, message, color) VALUES (${newRunId}, false, 'evacuation', '', '#c0392b')`,
      // Game config
      sql`INSERT INTO game_config (run_id, lesson_window_active, lesson_window_end) VALUES (${newRunId}, false, null)`,
      // Přiřazení jednotek (zkopírovat z předchozího běhu)
      ...teamUnitRows.map(r =>
        sql`INSERT INTO team_units (team_id, unit_id, triplet, run_id) VALUES (${r.team_id}, ${r.unit_id}, ${r.triplet}, ${newRunId})`
      ),
      // Kruhy (zkopírovat z předchozího běhu)
      ...circleRows.map(r =>
        sql`INSERT INTO circle_members (circle_id, character_id, run_id) VALUES (${r.circle_id}, ${r.character_id}, ${newRunId})`
      ),
      // Role jednotek (zkopírovat z předchozího běhu)
      ...holderRows.map(r =>
        sql`INSERT INTO role_holders (run_id, role_id, character_id) VALUES (${newRunId}, ${r.role_id}, ${r.character_id})`
      ),
    ])

    return Response.json({ id: newRunId })
  } catch (err) {
    console.error("[api/runs POST]", err)
    return new Response("Server error", { status: 500 })
  }
}

export async function PATCH(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  try {
    const body = await req.json() as
      | { action: "setActive"; runId: number }
      | { action: "setDates"; runId: number; startsOn?: string; endsOn?: string }
      | { action: "deactivate" }

    // Konec hraní: žádný běh není aktivní, data běhů zůstávají.
    if (body.action === "deactivate") {
      await sql`UPDATE runs SET is_active = FALSE WHERE is_active = TRUE`
      return new Response(null, { status: 204 })
    }
    if (body.action !== "setActive" && body.action !== "setDates") return new Response("Bad request", { status: 400 })

    // Zkušební běh se nikdy nespouští ani nemá termín.
    await ensureSetupColumns()
    const [existing] = await sql`SELECT id FROM runs WHERE id = ${body.runId} AND NOT is_test`
    if (!existing) return new Response("Run not found", { status: 404 })

    if (body.action === "setDates") {
      const dates = checkDates(body.startsOn, body.endsOn)
      if (typeof dates === "string") return new Response(dates, { status: 400 })
      await sql`UPDATE runs SET starts_on = ${dates.startsOn}, ends_on = ${dates.endsOn} WHERE id = ${body.runId}`
      return new Response(null, { status: 204 })
    }

    await sql.transaction([
      sql`UPDATE runs SET is_active = FALSE WHERE is_active = TRUE`,
      sql`UPDATE runs SET is_active = TRUE WHERE id = ${body.runId}`,
    ])
    // Bez kódů by se do spuštěného běhu nikdo nepřihlásil: chybějící se doplní.
    await ensureCodes(body.runId)

    return new Response(null, { status: 204 })
  } catch (err) {
    console.error("[api/runs PATCH]", err)
    return new Response("Server error", { status: 500 })
  }
}

/** Běh je vždy vícedenní: začátek i konec jsou povinné a konec je po začátku. */
function checkDates(startsOn: unknown, endsOn: unknown): { startsOn: string; endsOn: string } | string {
  if (!isIsoDate(startsOn)) return "Datum začátku běhu je povinné"
  if (!isIsoDate(endsOn)) return "Datum konce běhu je povinné"
  if (endsOn <= startsOn) return "Konec běhu musí být po začátku"
  return { startsOn, endsOn }
}
