import { test } from "node:test"
import assert from "node:assert/strict"
import { checkAvoidPassword, parseAvoidNote, AVOID_MAX } from "./avoid-note.ts"
import { hashPassword } from "./password-hash.ts"

// Skutečné heslo v repu není; ověřuje se proti otisku testovacího hesla.
const hash = await hashPassword("testovaci-heslo")
const req = (pw) => new Request("http://x/", { headers: pw === undefined ? {} : { "x-avoid-password": encodeURIComponent(pw) } })

test("bez dodatečného hesla neprojde", async () => {
  assert.equal(await checkAvoidPassword(req(), hash), false)
})

test("špatné heslo neprojde", async () => {
  assert.equal(await checkAvoidPassword(req("kaguja-2027"), hash), false)
  assert.equal(await checkAvoidPassword(req("testovaci-heslo "), hash), false)
})

test("správné heslo projde", async () => {
  assert.equal(await checkAvoidPassword(req("testovaci-heslo"), hash), true)
})

test("výchozí otisk nepustí testovací ani prázdné heslo", async () => {
  assert.equal(await checkAvoidPassword(req("testovaci-heslo")), false)
  assert.equal(await checkAvoidPassword(req("")), false)
})

test("rozbitá hlavička neshodí server", async () => {
  const r = new Request("http://x/", { headers: { "x-avoid-password": "%E0%A4%A" } })
  assert.equal(await checkAvoidPassword(r, hash), false)
})

test("odpověď se ořízne a jiný typ než text je prázdný", () => {
  assert.equal(parseAvoidNote("  Petr  "), "Petr")
  assert.equal(parseAvoidNote(42), "")
  assert.equal(parseAvoidNote(undefined), "")
  assert.equal(parseAvoidNote("x".repeat(AVOID_MAX + 50)).length, AVOID_MAX)
})
