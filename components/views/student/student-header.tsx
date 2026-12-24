"use client"

import { TeamIcon } from "@/components/shared/team-icon"
import { KaichiBadge, SpecBadge } from "@/components/shared/badges"
import type { Standing } from "@/lib/standing"
import type { Character, Team } from "@/lib/types"

function Figure({ label, points, standing }: { label: string; points: number; standing: Standing | null }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd><b>{points}</b>{standing && <span>{standing.rank}. z {standing.total}</span>}</dd>
    </div>
  )
}

export function StudentHeader({ student, team, playerStanding, teamStanding }: {
  student: Character; team?: Team; playerStanding: Standing | null; teamStanding: Standing | null
}) {
  return (
    <div className="hra-in hra-on-desk hra-student">
      <div>
        <h1>{student.name}</h1>
        <div className="hra-student-meta">
          {team && <span className="hra-team"><TeamIcon teamId={team.id} size={18} /> {team.name}</span>}
          <SpecBadge spec={student.specialization} />
          <KaichiBadge level={student.kaichiLevel ?? 0} />
        </div>
      </div>
      <dl>
        <Figure label="Tvoje body" points={student.points ?? 0} standing={playerStanding} />
        {team && <Figure label="Tým" points={team.points} standing={teamStanding} />}
      </dl>
    </div>
  )
}
