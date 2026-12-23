import { test } from "node:test"
import assert from "node:assert/strict"
import { renameKaichi } from "./cisiki.ts"

test("uprostřed věty malé č, na začátku velké", () => {
  assert.equal(renameKaichi("# Systém Kaichi"), "# Systém čišiki")
  assert.equal(renameKaichi("Držitel Kaichi mlčí. Kaichi je nástroj."), "Držitel čišiki mlčí. Čišiki je nástroj.")
  assert.equal(renameKaichi(":::k7\nKaichi je nástroj"), ":::k7\nČišiki je nástroj")
  assert.equal(renameKaichi("4. **Udělení Kaichi V** všem"), "4. **Udělení čišiki V** všem")
})

test("odrážky a tučné písmo na začátku, japonské znaky", () => {
  assert.equal(renameKaichi("- **Kaichi I** — 第一階知 *Dai Ichi Kaichi* — nárok"), "- **Čišiki I** — 第一知識 *Dai Ichi čišiki* — nárok")
  assert.equal(renameKaichi("**Kaichi** (階知, *úroveň poznání*)"), "**Čišiki** (知識, *úroveň poznání*)")
})

test("nápis verzálkami zůstane verzálkami", () => {
  assert.equal(renameKaichi("REVIZE · KAICHI VI"), "REVIZE · ČIŠIKI VI")
})

test("podruhé už nic nemění a vnitřní názvy nechá být", () => {
  const once = renameKaichi("Kaichi. Shidōsei. Systém Kaichi [odkaz](system-kaichi)")
  assert.equal(once, "Čišiki. Shidōsei. Systém čišiki [odkaz](system-kaichi)")
  assert.equal(renameKaichi(once), once)
})
