"use client"

import React, { useState, useMemo } from "react"
import {
  IconPlus, IconDashboard, IconList, IconChartLine, IconStar,
  IconBell, IconSettings, IconClipboardList,
} from "@tabler/icons-react"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { useGame } from "@/lib/game-context"
import { ScoreboardComponent, type ScoreMode } from "@/components/panels/scoreboard"
import { PointAssignmentForm } from "@/components/panels/point-assignment"
import { PointAssignmentSheet, DashboardTabsList, SectionCard, type DashboardTab } from "@/components/shared/dashboard-parts"
import { TeamIcon } from "@/components/shared/team-icon"
import { TransactionLog } from "@/components/panels/transaction-log"
import { ChartsPanel } from "@/components/panels/charts"
import { KaichiPanel } from "@/components/panels/kaichi"
import { AlarmPanel } from "@/components/panels/alarm"
import { GameSetupPanel } from "@/components/panels/game-setup"

const tabs: DashboardTab[] = [
  { value:"overview", label:"Přehled",       Icon:IconDashboard },
  { value:"points",   label:"Zadávání bodů", Icon:IconPlus },
  { value:"log",      label:"Log",           Icon:IconList },
  { value:"charts",   label:"Grafy",         Icon:IconChartLine },
  { value:"kaichi",   label:"Čišiki",        Icon:IconStar },
  { value:"alarm",    label:"Alarm",         Icon:IconBell },
  { value:"settings", label:"Nastavení",     Icon:IconSettings },
]

export function GMDashboard() {
  const { teams, alarmState, runs, activeRunId } = useGame()
  const [sbMode,    setSbMode]    = useState<ScoreMode>("teams")

  const sorted    = useMemo(() => [...teams].sort((a,b) => b.points - a.points), [teams])
  const leader    = sorted[0]
  const activeRun = useMemo(() => runs.find(r => r.id === activeRunId), [runs, activeRunId])

  return (
    <div>
      {/* Růže leaves traces in the system — rare faint rose blip */}
      <img src="/ruze-rose.png" alt="" className="rose-ambient" />
      <div className="hra-in hra-on-desk hra-title">
        <div className="hra-top-side">
          <h1>Velitelský přehled</h1>
          {/* Běh se přepíná v Přípravě, Velín ho jen ukazuje. */}
          {activeRun && (
            <span className="hra-who"><b>{activeRun.name}</b> <span className="hra-chip">Aktivní</span></span>
          )}
          {/* Přechod do Přípravy ve stejné záložce; heslo Přípravy se drží
              v sessionStorage záložky, takže zpět do ní není potřeba se znovu přihlašovat. */}
          <a href="/priprava" className="hra-btn">
            <IconClipboardList size={16} /> Příprava
          </a>
        </div>
        <PointAssignmentSheet canCorrect />
      </div>

      <Tabs defaultValue="overview" className="gap-0">
        <DashboardTabsList tabs={tabs} />

        <div className="hra-sheet">
        <TabsContent value="overview">
          <dl className="hra-stats">
            <div>
              <dt>Vedoucí tým</dt>
              <dd>{leader ? <><TeamIcon teamId={leader.id} size={22} /> {leader.name}</> : "–"}</dd>
            </div>
            <div data-alarm={alarmState.active || undefined}>
              <dt>Alarm</dt>
              <dd>{alarmState.active ? <><IconBell size={22} /> {alarmState.message || "Aktivní"}</> : "Klid"}</dd>
            </div>
          </dl>
          <div className="hra-overview">
            <SectionCard title="Žebříček týmů">
              <ScoreboardComponent mode={sbMode} compact showModeToggle onModeChange={setSbMode} />
            </SectionCard>
            <SectionCard title="Posledních 5 akcí">
              <TransactionLog maxRows={5} />
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="points">
          <div style={{ maxWidth:520 }}><PointAssignmentForm canCorrect /></div>
        </TabsContent>
        <TabsContent value="log"><TransactionLog canExport /></TabsContent>
        <TabsContent value="charts"><ChartsPanel /></TabsContent>
        <TabsContent value="kaichi"><KaichiPanel canEdit /></TabsContent>
        <TabsContent value="alarm"><AlarmPanel /></TabsContent>
        <TabsContent value="settings"><GameSetupPanel /></TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
