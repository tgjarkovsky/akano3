import { test } from "node:test"
import assert from "node:assert/strict"
import { CHARACTERS } from "./data.ts"
import { shownSourceId, shownSourceRole } from "./ruze-mask.ts"

const roleOf = id => CHARACTERS.find(c => c.id === id)?.role

test("body od Růže se v logu tváří jako od učitele, pokaždé stejného", () => {
  const e = { id: "PEabc", sourceRole: "ruze", sourceCharacterId: "S026" }
  assert.equal(roleOf(shownSourceId(e)), "teacher")
  assert.equal(shownSourceId(e), shownSourceId({ ...e }))
  assert.equal(shownSourceRole(e), "teacher")
  assert.equal(shownSourceRole({ sourceRole: "student" }), "student")
})

test("ostatní zdroje se ukazují tak, jak jsou, i dar od Čiu", () => {
  assert.equal(shownSourceId({ id: "PE1", sourceRole: "student", sourceCharacterId: "S026" }), "S026")
  assert.equal(shownSourceId({ id: "PE2", sourceRole: "teacher", sourceCharacterId: "T1" }), "T1")
})
