import { CHARACTERS, TEAMS } from "@/lib/data"
import type { Role } from "@/lib/types"

// Kdo se dá ve Zkušebně zahrát, seskupené pro výběr.

const byRole = (role: Role) => CHARACTERS.filter(c => c.role === role).map(c => ({ id: c.id, name: c.name }))

export const RUZE_ID = CHARACTERS.find(c => c.role === "ruze")!.id
export const TEACHERS = byRole("teacher")

/** Studenti po týmech, bez Růže. */
export const STUDENT_GROUPS = TEAMS.map(t => ({
  label: t.name,
  options: CHARACTERS.filter(c => c.teamId === t.id && c.role === "student").map(c => ({ id: c.id, name: c.name })),
}))

export const ROLE_GROUPS = [
  { label: "Organizátoři", options: byRole("gm").map(c => ({ ...c, name: "Velín" })) },
  { label: "Učitelé", options: TEACHERS },
  { label: "Růže", options: byRole("ruze").map(c => ({ ...c, name: `${c.name} (Růže)` })) },
  ...STUDENT_GROUPS,
  { label: "Zařízení", options: [...byRole("library"), ...byRole("display")] },
]
