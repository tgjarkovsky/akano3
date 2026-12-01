import { test } from "node:test"
import assert from "node:assert/strict"
import { backupRow, BACKUP_HEADER, backupPrihlaska } from "./prihlaska-backup.ts"

const data = { firstName: "Jana", lastName: "Nováková", nickname: "Jája", email: "jana@example.cz", phone: "+420 777 000 000", run: "1" }

test("backupRow: sloupce odpovídají hlavičce a obsahují celý JSON", () => {
  const row = backupRow("create", 7, data, new Date("2026-12-01T10:00:00Z"))
  assert.equal(row.length, BACKUP_HEADER.length)
  assert.deepEqual(row.slice(0, 7), ["2026-12-01T10:00:00.000Z", "create", 7, "Jana", "Nováková", "Jája", "jana@example.cz"])
  assert.equal(row[7], "+420 777 000 000")
  assert.deepEqual(JSON.parse(row[8]), data)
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
