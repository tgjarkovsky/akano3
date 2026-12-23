import { requireAdmin } from "@/lib/admin-password"
import { grantZkusebna, hasZkusebna } from "@/lib/game-auth"
import { isSituation } from "@/lib/zkusebna"
import { ensureTestRun, setSituation } from "@/lib/zkusebna-store"

export const dynamic = "force-dynamic"

// POST /api/zkusebna
//   { action: "enter" } s heslem Přípravy  — pustí tenhle prohlížeč do Zkušebny
//   { action: "set", situation }           — nastaví situaci (kdo už ve Zkušebně je)
// Týká se jen zkušebního běhu, ostré běhy se nemění.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null) as { action?: unknown; situation?: unknown } | null
    if (body?.action === "enter") {
      const denied = await requireAdmin(req)
      if (denied) return denied
      await grantZkusebna(await ensureTestRun())
      return new Response(null, { status: 204 })
    }
    if (body?.action === "set") {
      if (!isSituation(body.situation)) return new Response("Neznámá situace", { status: 400 })
      if (!await hasZkusebna()) return new Response("Do Zkušebny se vstupuje z Přípravy.", { status: 401 })
      await setSituation(body.situation)
      return new Response(null, { status: 204 })
    }
    return new Response("Neznámá akce", { status: 400 })
  } catch (err) {
    console.error("[api/zkusebna]", err)
    return new Response("Server error", { status: 500 })
  }
}
