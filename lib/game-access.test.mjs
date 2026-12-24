import test from "node:test"
import assert from "node:assert/strict"
import {
  canDo, roleAllowedOnTerminal, normalizeCode, displayCode, parseCustomCode, generateCodes,
  sessionIdleExpired, SERVER_IDLE_MS, CODE_WORDS, parseTerminalLabel, isLocked, LOGIN_LIMIT,
} from "./game-access.ts"

test("studenti nesmí body, kaichi ani alarm; GM smí všechno herní", () => {
  for (const a of ["points", "pointsReverse", "kaichi", "alarm", "broadcast", "lessonToggle", "refillPool", "wikiAnyKaichi"]) {
    assert.equal(canDo("student", a), false, a)
  }
  for (const a of ["state", "points", "pointsReverse", "kaichi", "alarm", "broadcast", "lessonToggle", "refillPool", "wiki", "wikiAnyKaichi"]) {
    assert.equal(canDo("gm", a), true, a)
  }
  assert.equal(canDo("student", "gift"), true)
  assert.equal(canDo("ruze", "points"), true)
  assert.equal(canDo("teacher", "pointsReverse"), false)
  assert.equal(canDo("display", "wiki"), false)
  assert.equal(canDo("display", "broadcast"), false)
  assert.equal(canDo("library", "wikiAnyKaichi"), true)
  assert.equal(canDo("teacher", "wikiAnyKaichi"), false)
})

test("na hráčském terminálu se přihlásí jen studenti a Růže", () => {
  assert.equal(roleAllowedOnTerminal("student", "hraci"), true)
  assert.equal(roleAllowedOnTerminal("ruze", "hraci"), true)
  for (const r of ["gm", "teacher", "display", "library"]) assert.equal(roleAllowedOnTerminal(r, "hraci"), false, r)
  for (const r of ["gm", "teacher", "display", "library", "student"]) assert.equal(roleAllowedOnTerminal(r, "organizatori"), true, r)
})

test("kód se porovnává bez diakritiky, mezer, pomlček a velikosti písmen", () => {
  assert.equal(normalizeCode("liška 47"), "LISKA47")
  assert.equal(normalizeCode(" Liska-47 "), "LISKA47")
  assert.equal(normalizeCode(null), "")
  assert.equal(displayCode("  liška   47 "), "LISKA-47")
})

test("ruční kód chce písmena i číslice a rozumnou délku", () => {
  assert.deepEqual(parseCustomCode("Sakura 12"), { ok: true, display: "SAKURA-12", norm: "SAKURA12" })
  assert.equal(parseCustomCode("SOVA").ok, false)
  assert.equal(parseCustomCode("1234").ok, false)
  assert.equal(parseCustomCode("A1").ok, false)
  assert.equal(parseCustomCode("X".repeat(30) + "1").ok, false)
  assert.equal(parseCustomCode(5).ok, false)
})

test("generátor doplní jen chybějící kódy, unikátní a s různými slovy", () => {
  let seed = 7
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const ids = Array.from({ length: 45 }, (_, i) => `C${i}`)
  const existing = [{ characterId: "C0", code: "SOVA-47" }]
  const out = generateCodes(ids, existing, random)
  assert.equal(out.length, 44)
  assert.ok(!out.some(o => o.characterId === "C0"))
  const norms = new Set([...out.map(o => o.norm), "SOVA47"])
  assert.equal(norms.size, 45)
  const words = out.map(o => o.code.split("-")[0])
  assert.equal(new Set(words).size, words.length)
  assert.ok(!words.includes("SOVA"))
  for (const o of out) {
    assert.match(o.code, /^[A-Z]+-[1-9][0-9]$/)
    assert.ok(parseCustomCode(o.code).ok, o.code)
  }
})

test("slova kódů jsou unikátní a projdou jako kód", () => {
  assert.equal(new Set(CODE_WORDS).size, CODE_WORDS.length)
  for (const w of CODE_WORDS) assert.equal(normalizeCode(w), w)
})

test("relace studenta na serveru vyprší po nečinnosti, GM a obrazovky ne", () => {
  const now = new Date("2027-01-08T10:00:00Z")
  const old = new Date(now.getTime() - SERVER_IDLE_MS - 1000)
  const fresh = new Date(now.getTime() - 60_000)
  assert.equal(sessionIdleExpired("student", old, now), true)
  assert.equal(sessionIdleExpired("ruze", old, now), true)
  assert.equal(sessionIdleExpired("student", fresh, now), false)
  assert.equal(sessionIdleExpired("gm", old, now), false)
  assert.equal(sessionIdleExpired("display", old, now), false)
})

test("název terminálu a zámek po špatných pokusech", () => {
  assert.deepEqual(parseTerminalLabel("  Jídelna   1 "), { ok: true, value: "Jídelna 1" })
  assert.equal(parseTerminalLabel("").ok, false)
  assert.equal(parseTerminalLabel("x".repeat(61)).ok, false)
  assert.equal(isLocked(LOGIN_LIMIT.max - 1, LOGIN_LIMIT), false)
  assert.equal(isLocked(LOGIN_LIMIT.max, LOGIN_LIMIT), true)
})
