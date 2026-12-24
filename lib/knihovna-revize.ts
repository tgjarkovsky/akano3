import { renameKaichi } from "./cisiki.ts"
import { EDITS, EDITS_2, EDITS_3, EDITS_4, EDITS_5, EDITS_6, LINKS_6, NAMES, NAMES_2 } from "./knihovna-revize-data.ts"

// Revize článků knihovny. Každá proběhne v databázi jednou (lib/setup-schema.ts), v tomto
// pořadí; věta, kterou mezitím někdo upravil, zůstane, jak je. Nasazenou revizi už neměnit,
// další změny přidat jako novou.

export type ArticleText = { slug: string; title: string; content: string; category: string }
type Revision = {
  name: string; edits: [string, string, string][]; names: [string, string][]
  // Vazby na mapě [z, do, nový stupeň čišiki]; null vazbu smaže.
  links?: [string, string, number | null][]
}

export const REVISIONS: Revision[] = [
  // České přepisy japonských názvů a úpravy stylu (přehled v docs/knihovna-revize.md).
  { name: "knihovna-2026-12", edits: EDITS, names: NAMES },
  { name: "knihovna-2026-12-24", edits: EDITS_2, names: NAMES_2 },
  { name: "knihovna-2026-12-24-ucednik", edits: EDITS_3, names: [] },
  { name: "knihovna-2026-12-24-rad", edits: EDITS_4, names: [] },
  { name: "knihovna-2026-12-24-nejmenovany", edits: EDITS_5, names: [] },
  { name: "knihovna-2026-12-24-fakta", edits: EDITS_6, names: [], links: LINKS_6 },
]

export function reviseArticle(a: ArticleText, { edits, names }: Revision): ArticleText {
  const rename = (text: string) => names.reduce((t, [from, to]) => t.replaceAll(from, to), renameKaichi(text))
  let content = renameKaichi(a.content)
  for (const [slug, from, to] of edits) if (slug === a.slug) content = content.replace(from, () => to)
  return { slug: a.slug, title: rename(a.title), content: rename(content), category: rename(a.category) }
}
