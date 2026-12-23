import { test } from "node:test"
import assert from "node:assert/strict"
import { zkusebnaCharacter, zkusebnaPath, isSituation } from "./zkusebna.ts"
import { playedGame } from "./zkusebna-game.ts"
import { CHARACTERS } from "./data.ts"

const now = new Date("2027-01-05T18:00:00Z")

test("postava Zkušebny se pozná jen z její adresy", () => {
  assert.equal(zkusebnaCharacter(zkusebnaPath("S001")), "S001")
  assert.equal(zkusebnaCharacter("/character/S001"), null)
  assert.equal(zkusebnaCharacter("/zkusebna/"), null)
  assert.equal(zkusebnaCharacter("/zkusebna/S001/neco"), null)
})

test("neznámá situace neprojde", () => {
  assert.equal(isSituation("alarm"), true)
  assert.equal(isSituation("smazat"), false)
})

test("rozehraná hra: součty bodů sedí s logem", () => {
  const { log, points } = playedGame(now)
  const sum = {}
  for (const e of log) for (const id of e.resolvedCharacterIds) sum[id] = (sum[id] ?? 0) + e.amount
  for (const [id, p] of Object.entries(points)) assert.equal(p, sum[id] ?? 0, id)
  assert.ok(log.every(e => e.timestamp <= now))
})

test("rozehraná hra dodrží pravidla: Růže ±5 jednomu, dary z vlastního poolu", () => {
  const { log, pools } = playedGame(now)
  const ruze = log.filter(e => e.sourceRole === "ruze")
  assert.ok(ruze.length > 0)
  for (const e of ruze) { assert.equal(e.targetType, "student"); assert.ok(Math.abs(e.amount) <= 5) }
  assert.ok(Object.values(pools).every(p => p >= 0 && p <= 20))
  for (const e of log) {
    assert.ok(CHARACTERS.some(c => c.id === e.sourceCharacterId), e.sourceCharacterId)
    if (e.actionType === "peer_gift") assert.notEqual(e.sourceCharacterId, e.targetId)
  }
})

test("rozehraná hra se řídí rozdělením jednotek a kruhů v běhu", () => {
  const { log } = playedGame(now, { teamUnits: { T01: "U2" }, circleMembers: {} })
  const unit = log.find(e => e.targetType === "unit" && e.targetId === "U2")
  assert.deepEqual(unit.resolvedTeamIds, ["T01"])
})
