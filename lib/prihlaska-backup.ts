// Záložní kopie přihlášek do Google Sheetu přes Apps Script webhook (skript: docs/prihlasky-backup.gs).
// Sloupce stejné jako CSV export v Přípravě. Bez PRIHLASKA_BACKUP_URL se nic neposílá.

import { prihlaskaHeader, prihlaskaCells, type Prihlaska } from "./prihlaska.ts"
import { nameOf } from "./prihlaska-names.ts"

export type BackupKind = "create" | "edit"

export const backupHeader = () => ["Čas", "Typ", "ID", ...prihlaskaHeader()]

export const backupRow = (kind: BackupKind, id: number, data: Prihlaska, at = new Date()) =>
  [at.toISOString(), kind, id, ...prihlaskaCells(data, nameOf)]

/** Pošle verzi přihlášky do Sheetu. Nikdy nevyhodí: přihláška je už uložená v DB. */
export async function backupPrihlaska(kind: BackupKind, id: number, data: Prihlaska): Promise<void> {
  const url = process.env.PRIHLASKA_BACKUP_URL
  if (!url) return
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: process.env.PRIHLASKA_BACKUP_SECRET ?? "", header: backupHeader(), row: backupRow(kind, id, data) }),
      signal: AbortSignal.timeout(8000),
    })
    // Apps Script vrací vždy 200, odmítnutí pozná jen podle textu
    const text = await res.text()
    if (!res.ok || text !== "ok") console.error("[prihlaska backup]", res.status, text.slice(0, 200))
  } catch (err) {
    console.error("[prihlaska backup]", err)
  }
}
