"use client"

import { shownNote } from "@/lib/point-resolution"
import { useState, useEffect, useMemo } from "react"
import { IconBook, IconStar, IconCircleCheck } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useGame } from "@/lib/game-context"
import { getTeamName, formatDateTime, getCharName, getTargetName } from "@/lib/utils"
import { ACTION_LABELS, OTHER_ACTION } from "@/lib/constants"
import { shownSourceId } from "@/lib/ruze-mask"
import { LogRow } from "./log-row"
import type { Character, Team } from "@/lib/types"

const bodu = (n: number) => `${n} ${n === 1 ? "bod" : n >= 2 && n <= 4 ? "body" : "bodů"}`

export function StudentActionsTab({ student, team }: { student: Character; team?: Team }) {
  const { characters, pointLog, lessonWindowActive, lessonWindowEnd, claimLesson, giftPoints } = useGame()
  const [giftTarget,    setGiftTarget]    = useState("")
  const [giftAmount,    setGiftAmount]    = useState(5)
  const [giftConfirm,   setGiftConfirm]   = useState(false)
  const [giftSheetOpen, setGiftSheetOpen] = useState(false)
  const [lessonConfirm, setLessonConfirm] = useState(false)
  const [lessonCountdown, setLessonCountdown] = useState("")

  const pool           = student.peerPointPool ?? 0
  // Čiu (role ruze) musí být v seznamu taky, jinak by ji prozradilo, že tam chybí.
  const teammates      = useMemo(() => characters.filter(c => (c.role === "student" || c.role === "ruze") && c.id !== student.id), [characters, student.id])
  const giftTargetChar = characters.find(c => c.id === giftTarget)

  useEffect(() => {
    if (!lessonWindowEnd) return
    const iv = setInterval(() => {
      const diff = lessonWindowEnd.getTime() - Date.now()
      if (diff <= 0) { setLessonCountdown("Vypršelo"); clearInterval(iv); return }
      const m = Math.floor(diff / 60000), s = Math.floor((diff % 60000) / 1000)
      setLessonCountdown(`${m}:${String(s).padStart(2,"0")}`)
    }, 1000)
    return () => clearInterval(iv)
  }, [lessonWindowEnd])

  const claimed = student.lessonClaimedThisWindow
  const lessonOn = lessonWindowActive && !claimed
  const teamLog = pointLog
    .filter(e => team && e.resolvedTeamIds.includes(team.id))
    .slice(0, 30)

  return (
    <>
      <div className="hra-tiles">
        <button className="hra-tile" disabled={!lessonOn} onClick={() => setLessonConfirm(true)}>
          {claimed ? <IconCircleCheck size={44} strokeWidth={1.4} /> : <IconBook size={44} strokeWidth={1.4} />}
          <span>
            <b>Body za hodinu</b>
            <span>{claimed ? "Již uplatněno v tomto okně" : lessonWindowActive ? `+5 bodů${lessonCountdown && ` · zavírá za ${lessonCountdown}`}` : "Okno není aktivní"}</span>
          </span>
        </button>
        <button className="hra-tile hra-tile-red" disabled={pool <= 0} onClick={() => setGiftSheetOpen(true)}>
          <IconStar size={44} strokeWidth={1.4} />
          <span>
            <b>Darovat body</b>
            <span>{pool > 0 ? `Zbývá ti ${bodu(pool)}` : "Nemáš body k darování"}</span>
          </span>
        </button>
      </div>

      <div className="hra-head hra-head-next"><h2>Log bodů týmu</h2></div>
      {teamLog.length === 0 ? <p className="hra-empty">Zatím žádné záznamy.</p> : (
        <ul className="hra-log">
          {teamLog.map(e => (
            <LogRow key={e.id} amount={e.amount} title={ACTION_LABELS[e.actionType] ?? OTHER_ACTION}
              sub={<>{getCharName(shownSourceId(e))} → {getTargetName(e.targetType, e.targetId)}{e.note && ` · ${shownNote(e)}`}</>}
              when={formatDateTime(e.timestamp)} />
          ))}
        </ul>
      )}

      <Sheet open={giftSheetOpen} onOpenChange={setGiftSheetOpen}>
        <SheetContent side="bottom">
          <div className="hra-gift">
            <SheetHeader className="p-0"><SheetTitle>Darovat body</SheetTitle></SheetHeader>
            <div>
              <p>Zbývá ti <b>{bodu(pool)}</b></p>
              <Progress value={(pool / 20) * 100} aria-label="Zbývající body k darování" />
            </div>
            <div className="hra-field">
              <Label htmlFor="gift-to">Komu</Label>
              <Select value={giftTarget} onValueChange={(v) => setGiftTarget(v ?? "")}>
                <SelectTrigger id="gift-to" className="w-full">
                  {/* bez funkce by se po výběru ukázalo id postavy (S004) místo jména */}
                  <SelectValue>{(id: string) => id ? `${getCharName(id)} — ${getTeamName(giftTargetChar?.teamId ?? "")}` : "Vyber spolužáka…"}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {teammates.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name} — {getTeamName(c.teamId ?? "")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="hra-field">
              <Label htmlFor="gift-amount">Kolik bodů (nejvýš {pool})</Label>
              <Input id="gift-amount" type="number" value={giftAmount} min={1} max={pool}
                onChange={e => setGiftAmount(Math.min(pool, Math.max(1, Number(e.target.value))))} />
            </div>
            <Button disabled={!giftTarget || giftAmount <= 0 || giftAmount > pool}
              onClick={() => { setGiftSheetOpen(false); setGiftConfirm(true) }}>
              Darovat {bodu(giftAmount)}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={lessonConfirm} onOpenChange={setLessonConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Potvrdit body za hodinu</AlertDialogTitle>
            <AlertDialogDescription>
              Získáš <strong>+5 bodů</strong> pro sebe (pomůžou i týmu <strong>{team?.name}</strong>).
              V tomto okně lze uplatnit pouze jednou.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Zpět</AlertDialogCancel>
            <AlertDialogAction onClick={() => { claimLesson(student.id); setLessonConfirm(false) }}>Potvrdit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={giftConfirm} onOpenChange={setGiftConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Darovat body</AlertDialogTitle>
            <AlertDialogDescription>
              Darovat <strong>{bodu(giftAmount)}</strong> hráči{" "}
              <strong>{giftTargetChar?.name}</strong> ({getTeamName(giftTargetChar?.teamId ?? "")})?
              <br />Ze svého poolu zbyde <strong>{bodu(pool - giftAmount)}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Zpět</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              giftPoints(student.id, giftTarget, giftAmount)
              setGiftTarget(""); setGiftConfirm(false)
            }}>
              Darovat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
