"use client"

import React, { useMemo } from "react"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, usePlotArea, useYAxisScale,
} from "recharts"
import { IconShield } from "@tabler/icons-react"
import { useGame } from "@/lib/game-context"
import { spread } from "@/lib/spread"
import { teamTimeline, formatTimeOnly, type TimelineRow } from "@/lib/team-timeline"
import { TEAM_ICONS } from "@/lib/data"
import type { Team } from "@/lib/types"

// Barvy týmů jsou schválená výjimka z manuálu, jinak by deset čar nešlo rozlišit.
// Na okrové nejsou čitelné, proto graf leží na černé ploše.

const teamIcon = (id: string) => TEAM_ICONS[id] ?? IconShield

const ICON_GAP = 19

/** Ikony na konci čar. Týmy s podobnými body se rozestoupí a s čarou je spojí tenká linka. */
function EndIcons({ teams, last }: { teams: Team[]; last: TimelineRow }) {
  const plot = usePlotArea()
  const y = useYAxisScale()
  if (!plot || !y) return null
  const ends = teams
    .map(team => ({ team, y: y(Number(last[team.id])) ?? plot.y }))
    .sort((a, b) => a.y - b.y)
  const placed = spread(ends.map(e => e.y), ICON_GAP, plot.y, plot.y + plot.height)
  const x = plot.x + plot.width
  return <g>{ends.map(({ team, y }, i) => {
    const Icon = teamIcon(team.id)
    return (
      <g key={team.id}>
        <line x1={x + 1} y1={y} x2={x + 14} y2={placed[i]} stroke={team.color} strokeWidth={1} />
        <g transform={`translate(${x + 17}, ${placed[i] - 9})`}><Icon size={18} color={team.color} strokeWidth={2} /></g>
      </g>
    )
  })}</g>
}

const tick = { fill: "var(--ak-white)", fontSize: 13, fontFamily: "var(--font-sans)" }

export function ChartsPanel({ highlightId }: { highlightId?: string }) {
  const { teams, pointLog } = useGame()

  const timeData = useMemo(() => teamTimeline(teams, pointLog), [teams, pointLog])
  const sorted = useMemo(() => [...teams].sort((a, b) => b.points - a.points), [teams])

  if (!timeData.length) return <p className="hra-empty">Graf se ukáže, až někdo dostane první body.</p>

  return (
    <div className="hra-chart">
      <h3>Vývoj bodů v čase</h3>
      <div className="hra-chart-plot">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={timeData} margin={{ top: 14, right: 40, bottom: 8, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--ak-white)" strokeDasharray="1 7" />
            <XAxis dataKey="time" tick={tick} axisLine={{ stroke: "var(--ak-white)" }} tickLine={false} tickMargin={10}
              interval="preserveStartEnd" minTickGap={28} tickFormatter={formatTimeOnly} />
            <YAxis tick={tick} width={45} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
            <RechartsTooltip
              itemSorter={i => -Number(i.value)}
              contentStyle={{ backgroundColor:"var(--ak-black)", border:"1px solid var(--ak-white)", borderRadius:0, color:"var(--ak-white)", fontSize:14 }}
              itemStyle={{ padding:0 }}
            />
            {teams.map(t => (
              <Line key={t.id} type="linear" dataKey={t.id} name={t.name} isAnimationActive={false}
                stroke={t.color} strokeWidth={t.id === highlightId ? 5 : 2.5}
                dot={false}
                activeDot={{ r: 5, stroke: t.color, fill: t.color }}
              />
            ))}
            <EndIcons teams={teams} last={timeData[timeData.length - 1]} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ol className="hra-legend">
        {sorted.map(t => {
          const Icon = teamIcon(t.id)
          return (
            <li key={t.id} aria-current={t.id === highlightId ? "true" : undefined}>
              <i style={{ backgroundColor: t.color }} />
              <Icon size={18} color={t.color} strokeWidth={2} />
              <span>{t.name}</span>
              <b>{t.points}</b>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
