// Doplní do zálohy v Sheetu přihlášky, které se tam neposlaly (např. když nešel webhook).
// Bere přihlášky vytvořené nebo upravené po --od (čas posledního řádku v Sheetu).
// Z databáze jde jen poslední verze přihlášky, mezilehlé úpravy se nedají obnovit.
//
//   node --no-warnings --env-file=.env.production.local scripts/zaloha-doplnit.mjs --od 2026-12-07T21:50:18.501Z
//     jen vypíše, co by poslal
//   … --poslat   pošle řádky přes PRIHLASKA_BACKUP_URL (Apps Script musí fungovat)
//   … --tsv      vypíše řádky k ručnímu vložení do Sheetu (oddělené tabulátorem)
//   … --soubor prihlasky.json   místo databáze vezme JSON z GET /api/priprava/prihlasky

import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"
import { backupHeader, backupRow } from "../lib/prihlaska-backup.ts"

const args = process.argv.slice(2)
const arg = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
const since = new Date(arg("--od") ?? "")
if (isNaN(since.getTime())) {
  console.error("Chybí --od <ISO čas posledního řádku v Sheetu>")
  process.exit(1)
}
const file = arg("--soubor")
if (!file && !process.env.DATABASE_URL) {
  console.error("Chybí DATABASE_URL nebo --soubor")
  process.exit(1)
}
const send = args.includes("--poslat")
const tsv = args.includes("--tsv")

const all = file
  ? JSON.parse(readFileSync(file, "utf8")).map(r => ({
      id: r.id, data: r.data, edits: r.edits,
      created_at: new Date(r.createdAt), updated_at: new Date(r.updatedAt), deleted_at: r.deletedAt,
    }))
  : await neon(process.env.DATABASE_URL)`SELECT id, data, created_at, updated_at, edits, deleted_at FROM prihlasky`
const rows = all
  .filter(r => r.created_at > since || r.updated_at > since)
  .sort((a, b) => a.updated_at - b.updated_at || a.id - b.id)

const backupRows = rows.map(r => {
  const kind = r.created_at > since ? "create" : "edit"
  return { r, kind, row: backupRow(kind, r.id, r.data, r.updated_at) }
})

if (tsv) {
  const cell = v => String(v ?? "").replace(/[\t\r\n]+/g, " ")
  for (const { row } of backupRows) console.log(row.map(cell).join("\t"))
  process.exit(0)
}

console.error(`${rows.length} přihlášek po ${since.toISOString()}:`)
for (const { r, kind } of backupRows) {
  const name = [r.data.firstName, r.data.lastName].filter(Boolean).join(" ")
  const notes = [r.edits ? `upraveno ${r.edits}×` : "", r.deleted_at ? "SMAZANÁ" : ""].filter(Boolean).join(", ")
  console.error(`  ${r.id}\t${kind}\t${r.updated_at.toISOString()}\t${name}${notes ? `\t(${notes})` : ""}`)
}
if (!send) {
  console.error("\nNic neodesláno. Pro odeslání přidej --poslat, pro ruční vložení --tsv.")
  process.exit(0)
}

const url = process.env.PRIHLASKA_BACKUP_URL
if (!url) {
  console.error("Chybí PRIHLASKA_BACKUP_URL")
  process.exit(1)
}
let failed = 0
for (const { r, row } of backupRows) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.PRIHLASKA_BACKUP_SECRET ?? "", header: backupHeader(), row }),
    signal: AbortSignal.timeout(15000),
  })
  const text = await res.text()
  const ok = res.ok && text === "ok"
  if (!ok) failed++
  console.error(`  ${r.id}: ${ok ? "ok" : `CHYBA ${res.status} ${text.slice(0, 120).replace(/\s+/g, " ")}`}`)
  if (!ok && failed === 1 && r === backupRows[0].r) {
    console.error("První řádek neprošel, končím. Zkontroluj nasazení Apps Scriptu.")
    process.exit(1)
  }
}
console.error(failed ? `\n${failed} řádků neprošlo.` : "\nHotovo.")
process.exit(failed ? 1 : 0)
