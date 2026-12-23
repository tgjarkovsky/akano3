import { sql } from "@/lib/db"
import { requireAdmin } from "@/lib/admin-password"
import { requireGame } from "@/lib/game-auth"
import { ensureSetupColumns } from "@/lib/setup-schema"
import { canDo } from "@/lib/game-access"
import { gateLinks, type RawLink } from "@/lib/wiki-links"
import { validateWikiArticleInput } from "@/lib/wiki-validation"
import type { WikiArticle } from "@/lib/types"

export const dynamic = "force-dynamic"

function rowToArticle(r: Record<string, unknown>): WikiArticle {
  return {
    id: r.id, slug: r.slug, title: r.title, content: r.content, category: r.category,
    kaichiRequired: r.kaichi_required, sortOrder: r.sort_order,
    createdAt: r.created_at, updatedAt: r.updated_at,
  } as WikiArticle
}

// GET /api/wiki                — { articles, links } podle kaichi přihlášené postavy
// GET /api/wiki?kaichi=N        — { articles, links } pro zadaný stupeň (jen Knihovna a GM)
// Bez přihlášení do hry (relace na povoleném zařízení) se knihovna nevydá.
// GET /api/wiki?admin=1         — všechny články (Příprava, s heslem)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const admin = searchParams.get("admin") === "1"
    const kaichiParam = searchParams.get("kaichi")

    if (admin) {
      const denied = await requireAdmin(req)
      if (denied) return denied
      await ensureSetupColumns()
      const rows = await sql`
        SELECT * FROM wiki_articles ORDER BY category, sort_order, id
      `
      return Response.json(rows.map(rowToArticle))
    }

    const { session, denied } = await requireGame("wiki")
    if (denied) return denied
    await ensureSetupColumns()

    let kaichiLevel: number
    if (kaichiParam !== null) {
      if (!canDo(session.role, "wikiAnyKaichi")) return new Response("Na tohle tvoje postava nemá oprávnění.", { status: 403 })
      kaichiLevel = Math.max(0, Math.min(8, Number(kaichiParam) || 0))
    } else {
      const [state] = await sql`
        SELECT kaichi_level FROM character_state
        WHERE character_id = ${session.characterId} AND run_id = ${session.runId}
      `
      kaichiLevel = (state?.kaichi_level as number) ?? 0
    }

    const rows = await sql`
      SELECT * FROM wiki_articles
      WHERE kaichi_required <= ${kaichiLevel}
      ORDER BY category, sort_order, id
    `
    const articles = rows.map(rowToArticle)
    const linkRows = await sql`
      SELECT from_slug, to_slug, label, kaichi_required FROM wiki_links
    `
    const links = gateLinks(linkRows as RawLink[], kaichiLevel, new Set(articles.map(a => a.slug)))
    return Response.json({ articles, links })
  } catch (err) {
    console.error("[wiki GET]", err)
    return new Response("Server error", { status: 500 })
  }
}

// POST /api/wiki — create article
export async function POST(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied
  try {
    const parsed = validateWikiArticleInput(await req.json().catch(() => null))
    if (!parsed.ok) return new Response(parsed.error, { status: 400 })
    const body = parsed.value
    const [row] = await sql`
      INSERT INTO wiki_articles (slug, title, content, category, kaichi_required, sort_order)
      VALUES (${body.slug}, ${body.title}, ${body.content}, ${body.category}, ${body.kaichiRequired}, ${body.sortOrder})
      RETURNING *
    `
    return Response.json(row, { status: 201 })
  } catch (err) {
    console.error("[wiki POST]", err)
    return new Response(String(err), { status: 500 })
  }
}
