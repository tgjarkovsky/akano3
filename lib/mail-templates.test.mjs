import { test } from "node:test"
import assert from "node:assert/strict"
import { fillVars, renderMail, mailHtml, findTemplate, sampleVars, MAIL_TEMPLATES } from "./mail-templates.ts"

test("dosadí proměnné, neznámá zůstane vidět", () => {
  assert.equal(fillVars("Ahoj {{jmeno}}, {{ do }} {{nic}}", { jmeno: "Terka", do: "1. 2." }), "Ahoj Terka, 1. 2. {{nic}}")
})

test("HTML escapuje vstup a formátuje tučně a kurzívu", () => {
  const { html, text } = renderMail({ subject: "S", body: "**Pozor** na *tohle* <b>{{x}}</b>" }, { x: "a&b" })
  assert.match(html, /<strong>Pozor<\/strong> na <em>tohle<\/em> &lt;b&gt;a&amp;b&lt;\/b&gt;/)
  assert.equal(text, "Pozor na tohle <b>a&b</b>\n")
})

test("odstavce, zalomení a odkaz na samostatném řádku jako tlačítko", () => {
  const { html } = renderMail({ subject: "S", body: "a\nb\n\n{{odkaz}}\n\nviz https://x.cz/y." }, { odkaz: "https://x.cz/p/1" })
  assert.match(html, /<p[^>]*>a<br>b<\/p>/)
  assert.match(html, /<a href="https:\/\/x\.cz\/p\/1"[^>]*>Otevřít odkaz<\/a>/)
  assert.match(html, /viz <a href="https:\/\/x\.cz\/y"[^>]*>https:\/\/x\.cz\/y<\/a>\./)
})

test("rám podle vizuálního manuálu: jen pět barev, ostré rohy, bez stínů", () => {
  const { html } = renderMail({ subject: "S", body: "a\n\nhttps://x.cz/p/1" }, {})
  const colors = new Set(html.match(/#[0-9a-f]{3,8}\b/gi).map(c => c.toUpperCase()))
  assert.deepEqual([...colors].filter(c => !["#72150C", "#14797C", "#DDB57E", "#060606", "#FFFFFF"].includes(c)), [])
  assert.doesNotMatch(html, /border-radius:[^0]|box-shadow|gradient/)
})

test("logo jen s absolutní URL webu", () => {
  assert.doesNotMatch(mailHtml("S", "a"), /<img/)
  assert.match(mailHtml("S", "a", "https://akano3.cz/"), /<img src="https:\/\/akano3\.cz\/akano3-kruh\.png"/)
})

test("předmět bez zalomení a s dosazenými proměnnými", () => {
  assert.equal(renderMail({ subject: "Ahoj\n{{jmeno}} ", body: "" }, { jmeno: "T" }).subject, "Ahoj T")
})

test("výchozí šablony používají jen své proměnné", () => {
  for (const t of MAIL_TEMPLATES) {
    const r = renderMail(t, sampleVars(t))
    assert.doesNotMatch(r.subject + r.text, /\{\{/, t.id)
  }
  assert.ok(findTemplate("prihlaska-potvrzeni"))
})
