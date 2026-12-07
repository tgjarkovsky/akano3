import { requireAdmin } from "@/lib/admin-password"
import { currentTerminal, enrollTerminal } from "@/lib/game-auth"
import { isTerminalKind, parseTerminalLabel } from "@/lib/game-access"

export const dynamic = "force-dynamic"

// GET /api/hra/terminal — je tohle zařízení povolené pro hru? { enrolled, label, kind }
export async function GET() {
  try {
    const t = await currentTerminal()
    return Response.json(t ? { enrolled: true, label: t.label, kind: t.kind } : { enrolled: false }, { headers: { "Cache-Control": "no-store" } })
  } catch (err) {
    console.error("[hra/terminal GET]", err)
    return new Response("Server error", { status: 500 })
  }
}

// POST /api/hra/terminal { label, kind, by? } s heslem Přípravy — povolí tohle zařízení.
export async function POST(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  try {
    const body = await req.json().catch(() => null) as { label?: unknown; kind?: unknown; by?: unknown } | null
    const label = parseTerminalLabel(body?.label)
    if (!label.ok) return new Response(label.error, { status: 400 })
    if (!isTerminalKind(body?.kind)) return new Response("Vyber, jestli je zařízení hráčské, nebo organizátorské.", { status: 400 })
    const by = typeof body?.by === "string" ? body.by.slice(0, 60) : null
    const t = await enrollTerminal(label.value, body.kind, by)
    return Response.json({ enrolled: true, label: t.label, kind: t.kind }, { status: 201 })
  } catch (err) {
    console.error("[hra/terminal POST]", err)
    return new Response("Server error", { status: 500 })
  }
}
