"use client"

import { TEAMS, CHARACTERS } from "@/lib/data"
import { TeamIcon } from "@/components/shared/team-icon"
import { SpecBadge, RoleBadge } from "@/components/shared/badges"
import { PersonCard } from "./person-card"

export function PeopleTab({ studentId }: { studentId: string }) {
  return (
    <>
      <div className="hra-head"><h2>Studenti</h2></div>
      <div className="hra-groups">
        {TEAMS.map(t => {
          const members = CHARACTERS.filter(c => c.teamId === t.id && (c.role === "student" || c.role === "ruze"))
          if (!members.length) return null
          return (
            <section key={t.id}>
              <h3 className="hra-team"><TeamIcon teamId={t.id} size={20} /> {t.name}</h3>
              <ul>
                {members.map(c => (
                  <PersonCard key={c.id} name={c.name} isYou={c.id === studentId} badge={<SpecBadge spec={c.specialization} />} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <div className="hra-head hra-head-next"><h2>Dospělí</h2></div>
      <div className="hra-groups">
        <ul>
          {CHARACTERS.filter(c => c.role === "teacher" || c.role === "gm").map(c => (
            <PersonCard key={c.id} name={c.name} badge={<RoleBadge role={c.role} />} />
          ))}
        </ul>
      </div>
    </>
  )
}
