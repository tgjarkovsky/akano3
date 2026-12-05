import { requireAdmin } from "@/lib/admin-password"
import { checkAvoidPassword } from "@/lib/avoid-note"
import { listAvoidNotes } from "@/lib/prihlaska-store"

export const dynamic = "force-dynamic"

// GET /api/priprava/prihlasky/citlive — odpovědi „s kým nechci bližší vztah“
// podle id přihlášky. Kromě hesla Přípravy chce i dodatečné heslo (x-avoid-password).
export async function GET(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  if (!await checkAvoidPassword(req)) return new Response("Špatné heslo.", { status: 403 })
  try {
    return Response.json(await listAvoidNotes(), { headers: { "Cache-Control": "no-store" } })
  } catch (err) {
    console.error("[priprava/prihlasky/citlive GET]", err)
    return new Response("Server error", { status: 500 })
  }
}
