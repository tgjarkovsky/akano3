"use client"

import React, { useState, useEffect } from "react"
import { IconClock } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useGame } from "@/lib/game-context"
import { UNITS, CIRCLES } from "@/lib/data"
import { getTeamName } from "@/lib/utils"
import { summarizeLessonClaims } from "@/lib/lesson-summary"
import { TeamIcon } from "@/components/shared/team-icon"
import type { Character } from "@/lib/types"
import type { PoolRefillMode } from "@/lib/peer-pool"

export function GameSetupPanel() {
  const { lessonWindowActive, lessonWindowEnd, toggleLesson, characters, refillPeerPools } = useGame()
  const [refillAmount, setRefillAmount] = useState(10)
  const [refillMode, setRefillMode] = useState<PoolRefillMode>("add")
  const poolTotal = characters.reduce((sum, c) => sum + (c.role === "student" || c.role === "ruze" ? c.peerPointPool : 0), 0)
  const [duration, setDuration] = useState(30)
  const [timeLeft, setTimeLeft] = useState("")

  useEffect(() => {
    if (!lessonWindowEnd) { setTimeLeft(""); return }
    const interval = setInterval(() => {
      const diff = lessonWindowEnd.getTime() - Date.now()
      if (diff <= 0) { setTimeLeft("Vypršelo"); clearInterval(interval); toggleLesson(false); return }
      const m = Math.floor(diff / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setTimeLeft(`${m}:${String(s).padStart(2,"0")}`)
    }, 1000)
    return () => clearInterval(interval)
  }, [lessonWindowEnd, toggleLesson])

  const summary = summarizeLessonClaims(characters)

  const nameList = (title: string, list: Character[]) => (
    <section>
      <h3>{title} ({list.length})</h3>
      {list.length === 0 ? <p>Nikdo.</p> : (
        <ul className="hra-names">
          {list.map(c => <li key={c.id} className="hra-team"><TeamIcon teamId={c.teamId} /> {c.name}</li>)}
        </ul>
      )}
    </section>
  )

  return (
    <div className="hra-setup">
      <section>
        <h2>Okno pro body za hodinu</h2>
        {lessonWindowActive ? (
          <>
            <div className="hra-plate">
              <IconClock size={32} strokeWidth={1.4} aria-hidden />
              <p>Okno je otevřené{timeLeft && <b>{timeLeft}</b>}</p>
              <button className="hra-btn" onClick={() => toggleLesson(false, duration)}>Zavřít okno</button>
            </div>
            <p>Uplatnilo <b>{summary.claimed.length}</b> z {summary.total} hráčů.</p>
            {nameList("Uplatnili", summary.claimed)}
            {nameList("Ještě ne", summary.pending)}
          </>
        ) : (
          <>
            <p>Okno je zavřené, studenti si teď o body za hodinu říct nemůžou.</p>
            <div className="hra-row">
              <div className="hra-field">
                <Label htmlFor="lesson-min">Délka (min)</Label>
                <Input id="lesson-min" type="number" value={duration} min={5} max={120} onChange={e => setDuration(Number(e.target.value))} />
              </div>
              <Button onClick={() => toggleLesson(true, duration)}>Otevřít okno</Button>
            </div>
          </>
        )}
      </section>

      <section>
        <h2>Body k darování</h2>
        <p>Každý hráč začíná s <b>20 body</b>. Všem dohromady zbývá <b>{poolTotal}</b>.</p>
        <div className="hra-row">
          <div className="hra-field">
            <Label htmlFor="pool-mode">Všem hráčům</Label>
            <select id="pool-mode" className="hra-select" value={refillMode} onChange={e => setRefillMode(e.target.value as PoolRefillMode)}>
              <option value="add">přidat</option>
              <option value="set">nastavit na</option>
            </select>
          </div>
          <div className="hra-field">
            <Label htmlFor="pool-amount">Bodů</Label>
            <Input id="pool-amount" type="number" value={refillAmount} min={1} max={100} onChange={e => setRefillAmount(Number(e.target.value))} />
          </div>
          <Button onClick={() => refillPeerPools(refillAmount, refillMode)}
            disabled={!Number.isInteger(refillAmount) || refillAmount < 1 || refillAmount > 100}>
            {refillMode === "add" ? "Přidat všem" : "Nastavit všem"}
          </Button>
        </div>
      </section>

      <section className="hra-setup-wide">
        <h2>Sestavení hry</h2>
        <div className="hra-groups">
          <section>
            <h3>Jednotky</h3>
            <ul>{UNITS.map(u => <li key={u.id} className="hra-person"><b>{u.name}</b> {u.teamIds.map(getTeamName).join(", ")}</li>)}</ul>
          </section>
          <section>
            <h3>Kruhy</h3>
            <ul>{CIRCLES.map(c => <li key={c.id} className="hra-person"><b>{c.name}</b></li>)}</ul>
          </section>
        </div>
      </section>
    </div>
  )
}
