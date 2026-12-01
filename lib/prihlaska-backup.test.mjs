import { test } from "node:test"
import assert from "node:assert/strict"
import { backupRow, backupHeader, backupPrihlaska } from "./prihlaska-backup.ts"
import { emptyPrefs } from "./prihlaska.ts"

const data = {
  firstName: "Jana", lastName: "Nováková", nickname: "Jája", email: "jana@example.cz", phone: "+420 777 000 000",
  run: "first", substitute: "yes", newsletter: "yes",
  paths: { adult: false, team: true, student: true }, genderPref: "any",
  team: { mates: "Petr, Eva", solo: true, picks: { T01: "S001" } },
  prefs: { ...emptyPrefs(), character: { S001: "yes", S002: "no" }, unit: { U1: "yes" } },
  visionImpaired: false, noteCasting: "", noteOrg: "ahoj", consent: true, sensitiveOk: true,
}

test("backupRow: sloupce sedí na hlavičku, volby jsou jména, žádný JSON", () => {
  const header = backupHeader()
  const row = backupRow("create", 7, data, new Date("2026-12-01T10:00:00Z"))
  assert.equal(row.length, header.length)
  const cell = name => row[header.indexOf(name)]
  assert.deepEqual(row.slice(0, 3), ["2026-12-01T10:00:00.000Z", "create", 7])
  assert.equal(cell("Jméno"), "Jana")
  assert.equal(cell("E-mail"), "jana@example.cz")
  assert.equal(cell("Týmy a postava"), "Tým 1: Mušaši")
  assert.equal(cell("Postavy chci moc"), "Mušaši")
  assert.equal(cell("Postavy nechci"), "Šigen")
  assert.equal(cell("Vzkaz"), "ahoj")
  assert.ok(row.every(c => !String(c).startsWith("{")))
})

test("backupPrihlaska: bez URL nic neposílá a nevyhodí", async () => {
  delete process.env.PRIHLASKA_BACKUP_URL
  await backupPrihlaska("edit", 1, data)
})

test("backupPrihlaska: síťová chyba nevyhodí", async () => {
  process.env.PRIHLASKA_BACKUP_URL = "http://127.0.0.1:1/nic"
  const err = console.error
  console.error = () => {}
  try { await backupPrihlaska("edit", 1, data) } finally { console.error = err; delete process.env.PRIHLASKA_BACKUP_URL }
})
