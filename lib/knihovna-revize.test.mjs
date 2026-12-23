import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { reviseArticle } from "./knihovna-revize.ts"
import { EDITS } from "./knihovna-revize-data.ts"

test("každá úprava se provede a názvy jsou česky", () => {
  for (const [slug, from, to] of EDITS) {
    const r = reviseArticle({ slug, title: "Shidōsei", category: "Junkin", content: from })
    assert.equal(r.title, "Šidósei")
    assert.equal(r.category, "Džunkin")
    assert.doesNotMatch(r.content, /[āīūēō]|(?<!d)(?<!ž)\bjunkin|Kaichi/i)
    if (from !== to) assert.notEqual(r.content, from)
  }
})

test("větu, kterou někdo přepsal, revize nechá být", () => {
  const r = reviseArticle({ slug: "divize-lovcu", title: "Divize", category: "Lovci", content: "Chtějí lovit dál a moje nová věta." })
  assert.equal(r.content, "Chtějí lovit dál a moje nová věta.")
})

test("výchozí články v kódu už jsou po revizi", () => {
  const src = readFileSync(new URL("../app/api/admin/seed-wiki/route.ts", import.meta.url), "utf8")
  assert.doesNotMatch(src, /Shid[oō]|Ry[oō]|Shin Junkin|[āīūēō]/)
})
