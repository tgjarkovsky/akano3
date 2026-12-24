"use client"

import React, { useState, useEffect, useMemo } from "react"
import { IconVolume } from "@tabler/icons-react"
import { useGame } from "@/lib/game-context"
import { rankShifts, formatShift } from "@/lib/rank-shift"
import { TeamIcon } from "@/components/shared/team-icon"
import { useAlarmSound } from "@/components/shared/alarm-banner"
import { TeamPlot } from "@/components/panels/charts"
import { ALARM_TYPES } from "@/components/panels/alarm"
import type { AlarmState } from "@/lib/types"

function ClockDisplay() {
  const now = () => new Date().toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" })
  const [time, setTime] = useState(now)
  useEffect(() => {
    const iv = setInterval(() => setTime(now()), 1000)
    return () => clearInterval(iv)
  }, [])
  // Server má jiný čas (i pásmo) než obrazovka, první tiknutí to srovná.
  return <span suppressHydrationWarning className="hra-wall-clock">{time}</span>
}

const ROTATE_MS = 18000
const VIEWS = [["studentScores", "Žebříček studentů"], ["teamChart", "Vývoj týmů v čase"]] as const

/** Alarm přes celou obrazovku. Zpráva může mít 5 i 500 znaků, písmo se zmenší tak, aby se vešla. */
function WallAlarm({ alarm }: { alarm: AlarmState }) {
  const kind = ALARM_TYPES.find(a => a.type === alarm.type)
  const Icon = kind?.Icon
  const message = alarm.message || kind?.label || ""
  const word = Math.max(1, ...message.split(/\s+/).map(w => w.length))
  const size = Math.min(11, 50 / Math.sqrt(message.length || 1), 100 / word)
  return (
    <div className="hra hra-wall-alarm" role="alert">
      {Icon && <Icon size="1em" strokeWidth={1.4} aria-hidden />}
      <p>Alarm</p>
      <h1 style={{ fontSize: `max(1.1rem, min(${size}vw, ${size * 1.75}vh))` }}>{message}</h1>
    </div>
  )
}

export function DisplayScreen() {
  const { characters, pointLog, alarmState, broadcastActive } = useGame()
  useAlarmSound(alarmState.active)
  // Nový objekt při každém přepnutí: odpočet i proužek začnou znovu, i když se klikne na stejný pohled.
  const [shown, setShown] = useState({ index: 0, turn: 0 })
  const show = (index: number) => setShown(s => ({ index, turn: s.turn + 1 }))
  const [plotHeight, setPlotHeight] = useState(600)

  useEffect(() => {
    if (alarmState.active) return
    const timer = setTimeout(() => show((shown.index + 1) % VIEWS.length), ROTATE_MS)
    return () => clearTimeout(timer)
  }, [shown, alarmState.active])

  const students = useMemo(() =>
    characters.filter(c => c.role === "student" || c.role === "ruze").sort((a,b) => b.points - a.points)
  , [characters])

  const shifts = useMemo(
    () => rankShifts(students, pointLog, "students", new Date(Date.now() - 30 * 60000)),
    [students, pointLog])

  if (alarmState.active) return <WallAlarm alarm={alarmState} />

  const [view, title] = VIEWS[shown.index]
  const rows = (columns: number) => Math.max(1, Math.ceil(students.length / columns))

  return (
    <div className="hra hra-wall">
      <h1 className="sr-only">{title}</h1>
      <div className="hra-wall-time" key={shown.turn} style={{ animationDuration: `${ROTATE_MS}ms` }} />

      <header className="hra-wall-top">
        <span className="hra-brand"><img src="/akano3-kruh.png" alt="" /> Akano3</span>
        <nav>
          {VIEWS.map(([id, label], i) => (
            <button key={id} aria-pressed={view === id} onClick={() => show(i)}>{label}</button>
          ))}
        </nav>
        {broadcastActive && <span className="hra-wall-live"><IconVolume size="1.2em" aria-hidden /> Živé vysílání</span>}
        <ClockDisplay />
      </header>

      <main className="hra-wall-sheet">
        {view === "studentScores" ? (
          <ol className="hra-wall-list" style={{ "--rows-2": rows(2), "--rows-3": rows(3) } as React.CSSProperties}>
            {students.map((s, i) => (
              <li key={s.id} data-top={i < 3 || undefined}>
                <span className="hra-wall-rank">{i + 1}</span>
                <TeamIcon teamId={s.teamId} />
                <span className="hra-wall-name">{s.name}</span>
                <span className="hra-wall-shift">{formatShift(shifts[s.id] ?? 0)}</span>
                <b>{s.points}</b>
              </li>
            ))}
          </ol>
        ) : (
          <div className="hra-wall-chart">
            <TeamPlot height="100%" named fontSize={Math.max(14, Math.round(plotHeight / 27))} onResize={(_, h) => setPlotHeight(h)} />
          </div>
        )}
      </main>
    </div>
  )
}
