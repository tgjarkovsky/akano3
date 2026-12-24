import React from "react"
import type { Role, ActionType, Specialization } from "@/lib/types"
import { ACTION_LABELS, OTHER_ACTION } from "@/lib/constants"
import { romanNumeral } from "@/lib/utils"

// Štítky herních obrazovek (app/hra.css). Význam nese text, ne barva.

const ROLE_LABELS: Record<Role, string> = {
  gm: "GM", teacher: "Učitel", ruze: "Růže", student: "Student", display: "Obrazovka", library: "Knihovna",
}

const SPEC_LABELS: Record<Specialization, string> = { combat: "Boj", tactical: "Taktika", support: "Podpora" }

export function KaichiBadge({ level }: { level: number }) {
  if (!level) return null
  return <span className="hra-chip hra-chip-ink">čišiki {romanNumeral(level)}</span>
}

export const RoleBadge = ({ role }: { role: Role }) => <span className="hra-chip">{ROLE_LABELS[role]}</span>

export const ActionBadge = ({ type }: { type: ActionType }) => <span className="hra-chip">{ACTION_LABELS[type] ?? OTHER_ACTION}</span>

export const SpecBadge = ({ spec }: { spec?: Specialization }) =>
  spec ? <span className="hra-chip">{SPEC_LABELS[spec]}</span> : null
