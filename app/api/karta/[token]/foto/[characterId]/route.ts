import { isPrihlaskaToken } from "@/lib/prihlaska-store"
import { castPrihlaskaOf, getPhoto, getPlayerRun, isCastable, photoResponse } from "@/lib/cast-store"

export const dynamic = "force-dynamic"

// GET /api/karta/[token]/foto/[characterId] — fotka spoluhráče z Karty hráče.
// Jen pro přijatého hráče stejného běhu se zveřejněným obsazením.
export async function GET(_req: Request, { params }: { params: Promise<{ token: string; characterId: string }> }) {
  try {
    const { token, characterId } = await params
    if (!isPrihlaskaToken(token) || !isCastable(characterId)) return new Response("Nenalezeno", { status: 404 })
    const run = await getPlayerRun(token)
    const prihlaskaId = run && await castPrihlaskaOf(run.runId, characterId)
    const photo = prihlaskaId ? await getPhoto(prihlaskaId) : null
    return photo ? photoResponse(photo) : new Response("Nenalezeno", { status: 404 })
  } catch (err) {
    console.error("[karta foto GET]", err)
    return new Response("Server error", { status: 500 })
  }
}
