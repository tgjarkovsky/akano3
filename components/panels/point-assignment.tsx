"use client"

import React, { useState, useMemo } from "react"
import { IconCheck } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useGame } from "@/lib/game-context"
import { TEAMS, UNITS, CIRCLES, CHARACTERS } from "@/lib/data"
import { ACTION_LABELS, ACTION_DEFAULT_PTS } from "@/lib/constants"
import { resolveTargetCharacters, getCharName, getTeamName } from "@/lib/utils"
import type { ActionType } from "@/lib/types"

const POINT_CHARS = CHARACTERS.filter(c => c.role === "student" || c.role === "ruze")
type TargetType = "student" | "team" | "unit" | "circle"
const TARGET_LABELS: Record<TargetType, string> = { student: "Student", team: "Tým", unit: "Jednotka", circle: "Kruh" }

export function PointAssignmentForm({
  onClose, canCorrect = false,
}: {
  onClose?: () => void; canCorrect?: boolean
}) {
  const { assignPoints, currentUser, addToast } = useGame()
  const [targetType, setTargetType] = useState<TargetType>("student")
  const [targetId,   setTargetId]   = useState("")
  const [actionType, setActionType] = useState<ActionType>("mission_success")
  const [amount,     setAmount]     = useState(20)
  const [note,       setNote]       = useState("")
  const [confirm,    setConfirm]    = useState(false)

  const targetOptions = useMemo(() => {
    if (targetType === "student") return POINT_CHARS.map(c => ({ id:c.id, label:`${c.name} — ${getTeamName(c.teamId ?? "")}` }))
    if (targetType === "team") return TEAMS.map(t => ({ id:t.id, label:t.name }))
    if (targetType === "unit") return UNITS.map(u => ({ id:u.id, label:u.name }))
    return CIRCLES.map(c => ({ id:c.id, label:c.name }))
  }, [targetType])

  // Recipients (individual students) — each receives the full amount
  const resolvedRecipients = useMemo(() =>
    targetId ? resolveTargetCharacters(targetType, targetId).map(getCharName).join(", ") : "—"
  , [targetType, targetId])

  const actions = (canCorrect
    ? Object.entries(ACTION_LABELS)
    : Object.entries(ACTION_LABELS).filter(([k]) => k !== "correction")
  ) as [ActionType, string][]

  const handleSubmit = () => {
    if (!currentUser) { addToast("Nejsi přihlášen", "error"); return }
    if (!targetId || !amount) { addToast("Vyplň všechna pole", "error"); return }
    assignPoints({
      sourceRole: currentUser.role,
      sourceCharacterId: currentUser.id,
      targetType, targetId, amount, actionType,
      note: note || undefined,
    })
    setTargetId(""); setNote(""); setConfirm(false)
    onClose?.()
  }

  const signed = `${amount > 0 ? "+" : ""}${amount}`

  return (
    <>
      <div className="hra-form">
        <div className="hra-field">
          <Label htmlFor="points-to">Komu</Label>
          <div className="hra-pills" role="group" aria-label="Druh cíle">
            {(Object.keys(TARGET_LABELS) as TargetType[]).map(t => (
              <button key={t} type="button" className="hra-pill" aria-pressed={targetType === t}
                onClick={() => { setTargetType(t); setTargetId("") }}>
                {TARGET_LABELS[t]}
              </button>
            ))}
          </div>
          <Select value={targetId} onValueChange={(v) => setTargetId(v ?? "")}>
            <SelectTrigger id="points-to" className="w-full">
              <SelectValue>{(id: string) => targetOptions.find(o => o.id === id)?.label ?? "Vyber cíl…"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {targetOptions.map(o => (
                <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {targetId && <p>Každý dostane {signed} b.: <b>{resolvedRecipients}</b></p>}
        </div>

        <div className="hra-field">
          <Label htmlFor="points-type">Typ akce</Label>
          <Select value={actionType} onValueChange={v => {
            setActionType(v as ActionType)
            setAmount(ACTION_DEFAULT_PTS[v as ActionType] || 10)
          }}>
            <SelectTrigger id="points-type" className="w-full">
              <SelectValue>{(v: ActionType) => ACTION_LABELS[v]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {actions.map(([k,v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="hra-field">
          <Label htmlFor="points-amount">Počet bodů</Label>
          <Input id="points-amount" type="number" value={amount} min={canCorrect ? undefined : 1}
            onChange={e => setAmount(Number(e.target.value))} />
        </div>

        <div className="hra-field">
          <Label htmlFor="points-note">Poznámka (nepovinná)</Label>
          <Textarea id="points-note" value={note} rows={2} placeholder="Stručný popis…" className="resize-none"
            onChange={e => setNote(e.target.value)} />
        </div>

        <Button onClick={() => setConfirm(true)} disabled={!targetId}><IconCheck size={16} /> Zadat body</Button>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Potvrdit zadání bodů</AlertDialogTitle>
            <AlertDialogDescription>
              Každý dostane <strong>{signed} bodů</strong>: {resolvedRecipients}
              <br />{ACTION_LABELS[actionType]}
              {note && <><br /><em>„{note}“</em></>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Zpět</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit}>Potvrdit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
