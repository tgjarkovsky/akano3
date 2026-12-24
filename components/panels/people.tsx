"use client"

import React, { useState, useMemo } from "react"
import { IconSearch } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useGame } from "@/lib/game-context"
import { CIRCLES, TEAMS, UNITS } from "@/lib/data"
import { RoleBadge, KaichiBadge, SpecBadge } from "@/components/shared/badges"
import { TeamIcon } from "@/components/shared/team-icon"

export function PeoplePanel() {
  const { characters } = useGame()
  const [search, setSearch] = useState("")

  const term = search.toLowerCase()

  const students = useMemo(() =>
    characters
      .filter(c => c.role === "student" || c.role === "ruze")
      .filter(c => !term || c.name.toLowerCase().includes(term))
      .sort((a, b) => {
        if (a.teamId !== b.teamId) return (a.teamId ?? "").localeCompare(b.teamId ?? "")
        return a.name.localeCompare(b.name, "cs")
      })
  , [characters, term])

  const adults = (["gm", "teacher"] as const).map(role => ({
    role,
    people: characters
      .filter(c => c.role === role && (!term || c.name.toLowerCase().includes(term)))
      .sort((a, b) => a.name.localeCompare(b.name, "cs")),
  })).filter(g => g.people.length > 0)

  return (
    <div>
      <div className="hra-head">
        <h2>Studenti ({students.length})</h2>
        <div className="hra-search">
          <IconSearch size={18} aria-hidden />
          <Input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Hledej jméno…" aria-label="Hledat podle jména" />
        </div>
      </div>

      {students.length === 0 ? <p className="hra-empty">Nikdo nenalezen.</p> : (
        <Table className="hra-table">
          <TableHeader>
            <TableRow>
              {["Jméno","Role","Tým","Jednotka","Kruhy","Specializace","Čišiki"].map(h => <TableHead key={h}>{h}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map(c => {
              const team    = TEAMS.find(t => t.id === c.teamId)
              const unit    = UNITS.find(u => u.id === c.unitId)
              const circles = CIRCLES.filter(ci => c.circleIds.includes(ci.id))
              return (
                <TableRow key={c.id}>
                  <TableCell><b>{c.name}</b></TableCell>
                  <TableCell><RoleBadge role={c.role} /></TableCell>
                  <TableCell>{team ? <span className="hra-team"><TeamIcon teamId={team.id} /> {team.name}</span> : "–"}</TableCell>
                  <TableCell>{unit?.name ?? "–"}</TableCell>
                  <TableCell className="hra-wrap">{circles.length > 0 ? circles.map(ci => ci.name).join(", ") : "–"}</TableCell>
                  <TableCell>{c.specialization ? <SpecBadge spec={c.specialization} /> : "–"}</TableCell>
                  <TableCell>{c.kaichiLevel > 0 ? <KaichiBadge level={c.kaichiLevel} /> : "–"}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}

      <div className="hra-head hra-head-next"><h2>Dospělí</h2></div>
      {adults.length === 0 ? <p className="hra-empty">Nikdo nenalezen.</p> : (
        <div className="hra-groups">
          {adults.map(g => (
            <section key={g.role}>
              <h3>{g.role === "gm" ? "GM" : "Učitelé"} ({g.people.length})</h3>
              <ul>{g.people.map(c => <li key={c.id} className="hra-person"><b>{c.name}</b></li>)}</ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
