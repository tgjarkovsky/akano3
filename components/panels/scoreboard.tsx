"use client"

import React, { useMemo } from "react"
import { useGame } from "@/lib/game-context"
import { UNITS, CIRCLES } from "@/lib/data"
import { resolvedCharsOf, charTeam } from "@/lib/utils"
import { unitPoints, circlePoints } from "@/lib/score-aggregation"
import { rankShifts, formatShift } from "@/lib/rank-shift"
import { TeamIcon } from "@/components/shared/team-icon"

export type ScoreMode = "students" | "teams" | "units" | "circles"

const MODES: [ScoreMode, string][] = [["students", "Studenti"], ["teams", "Týmy"], ["units", "Jednotky"], ["circles", "Kruhy"]]

export function ScoreboardComponent({
  mode = "teams",
  compact = false,
  highlightId,
  onModeChange,
  showModeToggle = false,
}: {
  mode?: ScoreMode
  compact?: boolean
  highlightId?: string
  onModeChange?: (m: ScoreMode) => void
  showModeToggle?: boolean
}) {
  const { teams, characters, pointLog } = useGame()

  const rows = useMemo(() => {
    if (mode === "students") {
      return characters
        .filter(c => c.role === "student" || c.role === "ruze")
        .sort((a,b) => b.points - a.points)
        .map((c,i) => ({ id: c.id, name: c.name, points: c.points, rank: i+1, iconTeamId: c.teamId }))
    }
    if (mode === "teams") {
      return [...teams].sort((a,b) => b.points - a.points).map((t,i) => ({
        id: t.id, name: t.name, points: t.points, rank: i+1, iconTeamId: t.id,
      }))
    }
    if (mode === "units") {
      return UNITS.map(u => {
        const pts = unitPoints(u.id, teams, characters)
        return { id:u.id, name:u.name, points:pts, rank:0, iconTeamId: undefined as string | undefined }
      }).sort((a,b)=>b.points-a.points).map((r,i)=>({...r, rank:i+1}))
    }
    return CIRCLES.map(c => {
      const pts = circlePoints(c.id, characters)
      return { id:c.id, name:c.name, points:pts, rank:0, iconTeamId: undefined as string | undefined }
    }).sort((a,b)=>b.points-a.points).map((r,i)=>({...r, rank:i+1}))
  }, [mode, teams, characters])

  // Recent deltas keyed by both team and character, so any mode can show them
  const recentChanges = useMemo(() => {
    const cutoff = new Date(Date.now() - 120000)
    const team: Record<string, number> = {}, char: Record<string, number> = {}
    pointLog.filter(e => e.timestamp > cutoff).forEach(e => {
      resolvedCharsOf(e).forEach(cid => {
        char[cid] = (char[cid] ?? 0) + e.amount
        const tid = charTeam(cid)
        if (tid) team[tid] = (team[tid] ?? 0) + e.amount
      })
    })
    return { team, char }
  }, [pointLog])

  const shifts = useMemo(() => {
    if (mode !== "students" && mode !== "teams") return {}
    return rankShifts(rows, pointLog, mode, new Date(Date.now() - 30 * 60000), charTeam)
  }, [mode, rows, pointLog])

  return (
    <div>
      {showModeToggle && (
        <div className="hra-pills" role="group" aria-label="Koho řadit">
          {MODES.map(([m, label]) => (
            <button key={m} className="hra-pill" aria-pressed={mode === m} onClick={() => onModeChange?.(m)}>{label}</button>
          ))}
        </div>
      )}

      <ol className={compact ? "hra-score hra-score-compact" : "hra-score"}>
        {rows.map(row => {
          const change = (mode === "students" ? recentChanges.char : recentChanges.team)[row.id] ?? 0
          return (
            <li key={row.id} data-lead={row.rank === 1 || undefined} aria-current={row.id === highlightId ? "true" : undefined}>
              <span className="hra-score-rank">{row.rank}.</span>
              <TeamIcon teamId={row.iconTeamId ?? row.id} size={compact ? 18 : 22} />
              <span className="hra-score-name">{row.name}</span>
              {change !== 0 && (
                <span className="hra-amount" data-sign={change < 0 ? "minus" : "plus"} title="Změna za poslední 2 minuty">
                  {change > 0 ? "+" : ""}{change}
                </span>
              )}
              {(mode === "students" || mode === "teams") && (
                <span className="hra-score-shift" title="Posun v pořadí za posledních 30 minut">{formatShift(shifts[row.id] ?? 0)}</span>
              )}
              <b className="hra-score-points">{row.points}</b>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
