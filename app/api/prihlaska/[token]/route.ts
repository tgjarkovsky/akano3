import { parsePrihlaska } from "@/lib/prihlaska"
import { getPlayerRun } from "@/lib/cast-store"
import { backupPrihlaska } from "@/lib/prihlaska-backup"
import { updatePrihlaska, isPrihlaskaToken, PRIHLASKA_IDS } from "@/lib/prihlaska-store"

export const dynamic = "force-dynamic"

const MAX_BODY = 64_000

// PUT /api/prihlaska/[token] — úprava odeslané přihlášky přes tajný odkaz, i po konci přihlašování.
// Přijatý hráč po zveřejnění obsazení už ne: odkaz ho vede na Kartu hráče.
export async function PUT(req: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params
    if (!isPrihlaskaToken(token)) return new Response("Odkaz neplatí.", { status: 404 })
    if (await getPlayerRun(token)) return new Response("Obsazení je zveřejněné, přihlášku už nejde upravit. Napiš organizátorům.", { status: 403 })
    const raw = await req.text()
    if (raw.length > MAX_BODY) return new Response("Přihláška je příliš velká.", { status: 413 })
    const parsed = parsePrihlaska(JSON.parse(raw || "null"), PRIHLASKA_IDS)
    if (!parsed.ok) return new Response(parsed.error, { status: 400 })
    const id = await updatePrihlaska(token, parsed.value)
    if (id === null) return new Response("Odkaz neplatí.", { status: 404 })
    await backupPrihlaska("edit", id, parsed.value)
    return Response.json({ ok: true })
  } catch (err) {
    if (err instanceof SyntaxError) return new Response("Neplatná přihláška.", { status: 400 })
    console.error("[prihlaska PUT]", err)
    return new Response("Server error", { status: 500 })
  }
}
