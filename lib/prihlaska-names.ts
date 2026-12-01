// Jména k id v přihlášce (postavy, týmy, jednotky, kruhy …) pro výpisy a exporty.

import { CHARACTERS, TEAMS, UNITS, CIRCLES } from "./data.ts"
import { SPECIALIZATION_OPTIONS, ORIGIN_OPTIONS } from "./setup-options.ts"
import type { NameOf, PrefKind } from "./prihlaska.ts"

const NAMES: Record<PrefKind | "team", Map<string, string>> = {
  adult: new Map(CHARACTERS.filter(c => c.role === "teacher").map(c => [c.id, c.name])),
  character: new Map(CHARACTERS.map(c => [c.id, c.name])),
  team: new Map(TEAMS.map(t => [t.id, t.name])),
  unit: new Map(UNITS.map(u => [u.id, u.name])),
  circle: new Map(CIRCLES.map(c => [c.id, c.name])),
  specialization: new Map(SPECIALIZATION_OPTIONS.map(o => [o.value, o.label])),
  origin: new Map(ORIGIN_OPTIONS.map(o => [o.value, o.label])),
}

export const nameOf: NameOf = (kind, id) => NAMES[kind].get(id) ?? id
