import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { REVISIONS, reviseArticle } from "./knihovna-revize.ts"
import { EDITS } from "./knihovna-revize-data.ts"

test("každá úprava se provede a názvy jsou česky", () => {
  for (const [slug, from, to] of EDITS) {
    const r = reviseArticle({ slug, title: "Shidōsei", category: "Junkin", content: from }, REVISIONS[0])
    assert.equal(r.title, "Šidósei")
    assert.equal(r.category, "Džunkin")
    assert.doesNotMatch(r.content, /[āīūēō]|(?<!d)(?<!ž)\bjunkin|Kaichi/i)
    if (from !== to) assert.notEqual(r.content, from)
  }
})

test("větu, kterou někdo přepsal, revize nechá být", () => {
  const r = reviseArticle({ slug: "divize-lovcu", title: "Divize", category: "Lovci", content: "Chtějí lovit dál a moje nová věta." }, REVISIONS[0])
  assert.equal(r.content, "Chtějí lovit dál a moje nová věta.")
})

test("výchozí články v kódu už jsou po revizi", () => {
  const src = readFileSync(new URL("../app/api/admin/seed-wiki/route.ts", import.meta.url), "utf8")
  assert.doesNotMatch(src, /Shid[oō]|Ry[oō]|Shin Junkin|[āīūēō]/)
})

test("další revize: detektor pravdy a znění shodné s kódem", () => {
  const r = reviseArticle({ slug: "detektor-lzi", title: "Detektor lži a zkoušky loajality", category: "Svět", content: "Surovina detektoru lži." }, REVISIONS[1])
  assert.equal(r.title, "Detektor pravdy a zkoušky loajality")
  assert.equal(r.content, "Surovina detektoru pravdy.")
  const src = readFileSync(new URL("../app/api/admin/seed-wiki/route.ts", import.meta.url), "utf8")
  const later = REVISIONS.slice(1)
  later.forEach((rev, i) => {
    for (const [slug, from] of rev.edits) {
      const { content } = later.slice(i).reduce((a, x) => reviseArticle(a, x), { slug, title: "", category: "", content: from })
      assert.notEqual(content, from)
      assert.ok(src.includes(content), `${slug}: výchozí text v kódu nemá nové znění`)
    }
  })
})

test("vazby po revizi odpovídají výchozím vazbám v kódu", () => {
  const src = readFileSync(new URL("../app/api/admin/seed-wiki/route.ts", import.meta.url), "utf8")
  for (const [from, to, level] of REVISIONS.flatMap(r => r.links ?? [])) {
    const line = src.split("\n").find(l => l.includes(`from_slug: "${from}", to_slug: "${to}"`))
    if (level === null) assert.equal(line, undefined)
    else assert.ok(line?.includes(`kaichi_required: ${level} `), `${from} → ${to}`)
  }
})
