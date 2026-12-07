import { requireAdmin } from "@/lib/admin-password"
import { findActiveRunId } from "@/lib/runs"
import { noActiveRun } from "@/lib/run-status"
import { startSession } from "@/lib/game-auth"

export const dynamic = "force-dynamic"

// POST /api/hra/velin s heslem Přípravy — otevře Velín (GM) i bez povoleného
// zařízení a bez kódu: heslo Přípravy je silnější než kód. Jen když běží běh.
export async function POST(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  try {
    const runId = await findActiveRunId()
    if (runId === null) return noActiveRun()
    await startSession("GM1", runId, null)
    return Response.json({ characterId: "GM1" })
  } catch (err) {
    console.error("[hra/velin]", err)
    return new Response("Server error", { status: 500 })
  }
}
