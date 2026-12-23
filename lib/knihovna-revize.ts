import { renameKaichi } from "./cisiki.ts"
import { EDITS, NAMES } from "./knihovna-revize-data.ts"

// Revize článků knihovny z prosince 2026: české přepisy japonských názvů a úpravy stylu
// (přehled „teď / nově“ v docs/knihovna-revize.md). V databázi proběhne jednou
// (lib/setup-schema.ts); věta, kterou mezitím někdo upravil, zůstane, jak je.

export const REVISION = "knihovna-2026-12"

export type ArticleText = { slug: string; title: string; content: string; category: string }

export const czechNames = (text: string) => NAMES.reduce((t, [from, to]) => t.replaceAll(from, to), text)

export function reviseArticle(a: ArticleText): ArticleText {
  let content = renameKaichi(a.content)
  for (const [slug, from, to] of EDITS) if (slug === a.slug) content = content.replace(from, () => to)
  return { slug: a.slug, title: czechNames(renameKaichi(a.title)), content: czechNames(content), category: czechNames(a.category) }
}
