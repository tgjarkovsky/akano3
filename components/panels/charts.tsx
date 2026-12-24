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

/** Konce čar: ikona, na projekci i jméno a body. Týmy s podobnými body se rozestoupí a s čarou je spojí tenká linka. */
function LineEnds({ teams, last, fontSize, named }: { teams: Team[]; last: TimelineRow; fontSize: number; named: boolean }) {
  const plot = usePlotArea()
  const y = useYAxisScale()
  if (!plot || !y) return null
  const ends = teams
    .map(team => ({ team, y: y(Number(last[team.id])) ?? plot.y }))
    .sort((a, b) => a.y - b.y)
  const icon = Math.round(fontSize * 1.4)
  const placed = spread(ends.map(e => e.y), icon + 1, plot.y, plot.y + plot.height)
  const x = plot.x + plot.width
  return <g>{ends.map(({ team, y }, i) => {
    const Icon = teamIcon(team.id)
    return (
      <g key={team.id}>
        <line x1={x + 1} y1={y} x2={x + icon * 0.8} y2={placed[i]} stroke={team.color} strokeWidth={1} />
        <g transform={`translate(${x + icon * 0.95}, ${placed[i] - icon / 2})`}><Icon size={icon} color={team.color} strokeWidth={2} /></g>
        {named && (
          <text x={x + icon * 2.2} y={placed[i]} dominantBaseline="central" fill={team.color} fontSize={fontSize} fontWeight={700}>
            {team.name}<tspan dx="0.6em" fill="var(--ak-white)">{team.points}</tspan>
          </text>
        )}
      </g>
    )
  })}</g>
}

/** Vývoj bodů týmů. Velikost písma řídí i ikony a okraje, projekce ji má několikanásobnou. */
export function TeamPlot({ height, fontSize = 13, named = false, highlightId, onResize }: {
  height: number | "100%"; fontSize?: number; named?: boolean; highlightId?: string; onResize?: (width: number, height: number) => void
}) {
  const { teams, pointLog } = useGame()
  const data = useMemo(() => teamTimeline(teams, pointLog), [teams, pointLog])
  if (!data.length) return <p className="hra-empty">Graf se ukáže, až někdo dostane první body.</p>

  const tick = { fill: "var(--ak-white)", fontSize, fontFamily: "var(--font-sans)" }
  const longest = Math.max(...teams.map(t => t.name.length))
  const right = named ? fontSize * (6 + longest * 0.55) : fontSize * 3
  return (
    <ResponsiveContainer width="100%" height={height} onResize={onResize}>
      <LineChart data={data} margin={{ top: fontSize, right, bottom: 8, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--ak-white)" strokeDasharray="1 7" />
        <XAxis dataKey="time" tick={tick} height={fontSize * 2.3} axisLine={{ stroke: "var(--ak-white)" }} tickLine={false} tickMargin={10}
          interval="preserveStartEnd" minTickGap={fontSize * 2} tickFormatter={formatTimeOnly} />
        <YAxis tick={tick} width={fontSize * 3.4} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
        <RechartsTooltip
          itemSorter={i => -Number(i.value)}
          contentStyle={{ backgroundColor:"var(--ak-black)", border:"1px solid var(--ak-white)", borderRadius:0, color:"var(--ak-white)", fontSize:14 }}
          itemStyle={{ padding:0 }}
        />
        {teams.map(t => (
          <Line key={t.id} type="linear" dataKey={t.id} name={t.name} isAnimationActive={false}
            stroke={t.color} strokeWidth={t.id === highlightId || named ? 5 : 2.5}
            dot={false}
            activeDot={{ r: 5, stroke: t.color, fill: t.color }}
          />
        ))}
        <LineEnds teams={teams} last={data[data.length - 1]} fontSize={fontSize} named={named} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function ChartsPanel({ highlightId }: { highlightId?: string }) {
  const { teams, pointLog } = useGame()
  const sorted = useMemo(() => [...teams].sort((a, b) => b.points - a.points), [teams])

  if (!teamTimeline(teams, pointLog).length) return <p className="hra-empty">Graf se ukáže, až někdo dostane první body.</p>

  return (
    <div className="hra-chart">
      <h3>Vývoj bodů v čase</h3>
      <div className="hra-chart-plot">
        <TeamPlot height={400} highlightId={highlightId} />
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
