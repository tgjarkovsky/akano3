"use client"

import React, { useState, useMemo } from "react"
import { IconUsers, IconTrophy, IconList, IconChartLine, IconBooks, IconStar } from "@tabler/icons-react"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { DashboardTabsList, type DashboardTab } from "@/components/shared/dashboard-parts"
import { useGame } from "@/lib/game-context"
import { standingOf } from "@/lib/standing"
import { ScoreboardComponent } from "@/components/panels/scoreboard"
import { ChartsPanel } from "@/components/panels/charts"
import { WikiPanel } from "@/components/panels/wiki"
import { StudentHeader } from "./student/student-header"
import { PeopleTab } from "./student/people-tab"
import { HistoryTab } from "./student/history-tab"
import { StudentActionsTab } from "./student/student-actions-tab"

const TABS: DashboardTab[] = [
  { value:"scoreboard", label:"Žebříček", Icon:IconTrophy },
  { value:"people", label:"Lidé", Icon:IconUsers },
  { value:"actions", label:"Akce", Icon:IconStar },
  { value:"history", label:"Moje body", Icon:IconList },
  { value:"wiki", label:"Informace", Icon:IconBooks },
]

const VIEWS = [["table", "Tabulka", IconList], ["chart", "Graf", IconChartLine]] as const

export function StudentDashboard() {
  const { currentUser, characters, teams } = useGame()
  const student  = characters.find(c => c.id === currentUser?.id)
  const team     = teams.find(t => t.id === student?.teamId)

  const playerStanding = useMemo(
    () => standingOf(student?.id ?? "", characters.filter(c => c.role === "student" || c.role === "ruze")),
    [characters, student?.id],
  )
  const teamStanding = useMemo(() => standingOf(student?.teamId ?? "", teams), [teams, student?.teamId])

  const [sbView, setSbView] = useState<"table" | "chart">("table")
  const [sbMode, setSbMode] = useState<"students" | "teams" | "units" | "circles">("teams")

  if (!student) return null

  return (
    <div>
      <StudentHeader student={student} team={team} playerStanding={playerStanding} teamStanding={teamStanding} />

      <Tabs defaultValue="scoreboard" className="gap-0">
        <DashboardTabsList tabs={TABS} fit />

        <div className="hra-sheet">

          {/* ŽEBŘÍČEK */}
          <TabsContent value="scoreboard">
            <div className="hra-head">
              <h2>Žebříček</h2>
              <div className="hra-pills" role="group" aria-label="Zobrazení">
                {VIEWS.map(([v, label, Icon]) => (
                  <button key={v} className="hra-pill" aria-pressed={sbView === v} onClick={() => setSbView(v)}><Icon size={16} /> {label}</button>
                ))}
              </div>
            </div>
            {sbView === "table"
              ? <ScoreboardComponent
                  mode={sbMode}
                  showModeToggle
                  onModeChange={setSbMode}
                  highlightId={sbMode === "students" ? student.id : student.teamId}
                />
              : <ChartsPanel highlightId={student.teamId} />
            }
          </TabsContent>

          <TabsContent value="people"><PeopleTab studentId={student.id} /></TabsContent>
          <TabsContent value="history"><HistoryTab studentId={student.id} /></TabsContent>

          <TabsContent value="wiki">
            <WikiPanel characterId={student.id} kaichiLevel={student.kaichiLevel ?? 0} />
          </TabsContent>

          <TabsContent value="actions"><StudentActionsTab student={student} team={team} /></TabsContent>

        </div>
      </Tabs>
    </div>
  )
}
