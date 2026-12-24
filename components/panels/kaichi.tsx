"use client"

import React, { useState, useMemo } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useGame } from "@/lib/game-context"
import { TEAMS } from "@/lib/data"
import { romanNumeral, getTeamName } from "@/lib/utils"
import { KaichiBadge } from "@/components/shared/badges"
import { TeamIcon } from "@/components/shared/team-icon"

const LEVELS = [0,1,2,3,4,5,6,7,8]
const levelLabel = (l: number) => l === 0 ? "0" : romanNumeral(l)

export function KaichiPanel({ canEdit = false }: { canEdit?: boolean }) {
  const { characters, updateKaichi } = useGame()
  const [filterTeam, setFilterTeam]   = useState("")
  const [pending,    setPending]       = useState<{ id: string; level: number } | null>(null)

  const students = useMemo(() =>
    characters
      .filter(c => c.role === "student" || c.role === "ruze")
      .filter(c => !filterTeam || c.teamId === filterTeam)
      .sort((a,b) => b.kaichiLevel - a.kaichiLevel)
  , [characters, filterTeam])

  const pendingChar = characters.find(c => c.id === pending?.id)
  const isPromotion = pending && pendingChar ? pending.level > pendingChar.kaichiLevel : false

  function requestChange(characterId: string, level: number) {
    const current = characters.find(c => c.id === characterId)?.kaichiLevel ?? 0
    if (level === current) return
    setPending({ id: characterId, level })
  }

  function confirm() {
    if (!pending) return
    updateKaichi(pending.id, pending.level)
    setPending(null)
  }

  return (
    <div>
      <div className="hra-head">
        <h2>Čišiki</h2>
        <Select value={filterTeam} onValueChange={(v) => setFilterTeam(v ?? "")}>
          <SelectTrigger aria-label="Tým" className="hra-pick">
            <SelectValue>{(v: string) => v ? getTeamName(v) : "Všechny týmy"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Všechny týmy</SelectItem>
            {TEAMS.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Table className="hra-table">
        <TableHeader>
          <TableRow>
            {["Jméno","Tým","Stupeň", ...(canEdit ? ["Změnit"] : [])].map(h => <TableHead key={h}>{h}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map(c => (
            <TableRow key={c.id}>
              <TableCell><b>{c.name}</b></TableCell>
              <TableCell><span className="hra-team"><TeamIcon teamId={c.teamId} /> {getTeamName(c.teamId ?? "")}</span></TableCell>
              <TableCell>{c.kaichiLevel > 0 ? <KaichiBadge level={c.kaichiLevel} /> : "–"}</TableCell>
              {canEdit && (
                <TableCell>
                  <Select value={String(c.kaichiLevel)} onValueChange={v => requestChange(c.id, Number(v))}>
                    <SelectTrigger aria-label={`Stupeň čišiki, ${c.name}`} className="hra-level">
                      <SelectValue>{(v: string) => levelLabel(Number(v))}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {LEVELS.map(l => (
                        <SelectItem key={l} value={String(l)}>{l === 0 ? "0, žádný" : `${romanNumeral(l)} (${l})`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={!!pending} onOpenChange={v => !v && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{isPromotion ? "Povýšit čišiki" : "Snížit čišiki"}</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{pendingChar?.name}</strong>: z {levelLabel(pendingChar?.kaichiLevel ?? 0)} na <strong>{levelLabel(pending?.level ?? 0)}</strong>.
              {!isPromotion && <><br />Snížení čišiki odebere přístup k utajeným informacím.</>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Zrušit</AlertDialogCancel>
            <AlertDialogAction onClick={confirm} className={isPromotion ? undefined : "hra-red"}>Potvrdit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
