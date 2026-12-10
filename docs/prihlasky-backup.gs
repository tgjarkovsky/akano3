// Záložní kopie přihlášek: Apps Script vázaný na Google Sheet.
//
// Nastavení:
// 1. V Sheetu Rozšíření → Apps Script, vlož tento soubor.
// 2. Nastavení projektu → Vlastnosti skriptu: přidej SECRET (stejná hodnota jako PRIHLASKA_BACKUP_SECRET).
// 3. Nasadit → Nové nasazení → Webová aplikace, spouštět jako: já, přístup: kdokoli.
// 4. URL nasazení dej do PRIHLASKA_BACKUP_URL (Vercel env + .env.local).
//
// Každé odeslání i úprava přihlášky přidá řádek do listu „Přihlášky“.
// Hlavičku posílá aplikace, zapíše se do prázdného listu.
// Po změně tohoto kódu: Nasadit → Spravovat nasazení → upravit → Nová verze.
//
// Tabulka musí zůstat v Mém disku. Ve sdíleném disku rolling.cz nejde skript nasadit
// (ani jako Správce), po přesunu tam záloha od 8. 12. 2026 tiše přestala běžet.
// Výpadek se dá doplnit skriptem scripts/zaloha-doplnit.mjs.

function doPost(e) {
  const body = JSON.parse(e.postData.contents)
  const secret = PropertiesService.getScriptProperties().getProperty("SECRET")
  if (!secret || body.secret !== secret) return ContentService.createTextOutput("forbidden")
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = ss.getSheetByName("Přihlášky") || ss.insertSheet("Přihlášky")
    if (sheet.getLastRow() === 0) sheet.appendRow(body.header)
    sheet.appendRow(body.row)
  } finally {
    lock.releaseLock()
  }
  return ContentService.createTextOutput("ok")
}
