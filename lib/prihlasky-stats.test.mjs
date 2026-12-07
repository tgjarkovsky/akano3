import { test } from "node:test"
import assert from "node:assert/strict"
import { prihlaskyStats } from "./prihlasky-stats.ts"
import { emptyPrefs } from "./prihlaska.ts"

const ids = {
  adult: ["TCH1", "TCH2"], character: ["S001", "S002", "S003"], unit: ["U1", "U2"],
  circle: ["C1"], specialization: ["combat"], teams: { T01: ["S001", "S002"], T02: ["S003", "S004"] },
}

const row = (createdAt, patch) => ({
  createdAt,
  data: {
    run: "any", genderPref: "any", paths: { adult: false, team: false, student: true },
    team: { mates: "", solo: false, picks: {} }, prefs: emptyPrefs(), ...patch,
  },
})

const rows = [
  row("2026-12-01T10:00:00Z", { run: "first", genderPref: "f", prefs: { ...emptyPrefs(), character: { S001: "yes", S002: "no" }, unit: { U2: "no" } } }),
  row("2026-12-01T23:30:00Z", { run: "first", genderPref: "m", prefs: { ...emptyPrefs(), character: { S001: "yes", S003: "yes" } } }),
  row("2026-12-04T08:00:00Z", {
    run: "second", paths: { adult: false, team: true, student: false },
    team: { mates: "x", solo: false, picks: { T02: "S004" } }, prefs: { ...emptyPrefs(), character: { S002: "no" } },
  }),
]

test("běhy a rod podle běhu", () => {
  const s = prihlaskyStats(rows, ids)
  assert.equal(s.total, 3)
  assert.deepEqual(s.runs, { first: 2, second: 1, any: 0 })
  assert.deepEqual(s.genderByRun.first, { f: 1, m: 1, any: 0 })
  assert.deepEqual(s.genderByRun.second, { f: 0, m: 0, any: 1 })
})

test("oblíbenost: od nejvíc ★, při shodě méně ✗, i položky bez hlasů", () => {
  const s = prihlaskyStats(rows, ids)
  assert.deepEqual(s.prefs.character, [
    { id: "S001", yes: 2, no: 0 }, { id: "S003", yes: 1, no: 0 }, { id: "S002", yes: 0, no: 2 },
  ])
  assert.deepEqual(s.prefs.unit, [{ id: "U1", yes: 0, no: 0 }, { id: "U2", yes: 0, no: 1 }])
  assert.deepEqual(s.prefs.adult.map(t => t.yes + t.no), [0, 0])
})

test("týmy: součet ★/✗ jejich postav a výběry z cesty Tým", () => {
  assert.deepEqual(prihlaskyStats(rows, ids).teams, [{ id: "T02", yes: 2, no: 0 }, { id: "T01", yes: 2, no: 2 }])
})

test("po dnech v pražském čase, s prázdnými dny", () => {
  assert.deepEqual(prihlaskyStats(rows, ids).perDay, [
    { day: "2026-12-01", count: 1 }, { day: "2026-12-02", count: 1 },
    { day: "2026-12-03", count: 0 }, { day: "2026-12-04", count: 1 },
  ])
  assert.deepEqual(prihlaskyStats([], ids).perDay, [])
})
