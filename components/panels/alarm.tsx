"use client"

import React, { useState } from "react"
import { IconBellRinging, IconX, IconCircleCheck, IconRun, IconSwords, IconUsers, IconAlarm } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useGame } from "@/lib/game-context"
import type { AlarmState } from "@/lib/types"

export const ALARM_TYPES: { type: AlarmState["type"]; label: string; Icon: React.ElementType }[] = [
  { type:"evacuation", label:"Evakuace",  Icon:IconRun    },
  { type:"battle",     label:"Do zbraně", Icon:IconSwords },
  { type:"assembly",   label:"Nástup",    Icon:IconUsers  },
  { type:"custom",     label:"Vlastní",   Icon:IconAlarm  },
]

export function AlarmPanel() {
  const { alarmState, triggerAlarm, dismissAlarm } = useGame()
  const [confirmType, setConfirmType] = useState<AlarmState["type"] | null>(null)
  const [customMsg,   setCustomMsg]   = useState("")

  const custom  = confirmType === "custom"
  const message = custom ? customMsg.trim() : (ALARM_TYPES.find(a => a.type === confirmType)?.label ?? "").toUpperCase()

  return (
    <div>
      <div className="hra-head"><h2>Alarm</h2></div>

      {alarmState.active ? (
        <div className="hra-alarm-now">
          <IconBellRinging size={44} strokeWidth={1.4} aria-hidden />
          <p>Právě zní<b>{alarmState.message || alarmState.type.toUpperCase()}</b></p>
          <button className="hra-btn" onClick={dismissAlarm}><IconX size={16} /> Zrušit alarm</button>
        </div>
      ) : (
        <p className="hra-alarm-off"><IconCircleCheck size={20} aria-hidden /> Žádný alarm není aktivní.</p>
      )}

      <div className="hra-tiles hra-tiles-four">
        {ALARM_TYPES.map(({ type, label, Icon }) => (
          <button key={type} className="hra-tile hra-tile-red" disabled={alarmState.active} onClick={() => setConfirmType(type)}>
            <Icon size={40} strokeWidth={1.4} />
            <b>{label}</b>
          </button>
        ))}
      </div>

      <AlertDialog open={!!confirmType} onOpenChange={v => !v && setConfirmType(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Spustit alarm?</AlertDialogTitle>
            <AlertDialogDescription>
              {custom ? "Zpráva" : <>Alarm <strong>{message}</strong></>} se zobrazí na všech obrazovkách všem hráčům.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {custom && (
            <div className="hra-field">
              <Label htmlFor="alarm-message">Zpráva alarmu</Label>
              <Input id="alarm-message" value={customMsg} onChange={e => setCustomMsg(e.target.value)} placeholder="Co mají hráči udělat…" />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Zpět</AlertDialogCancel>
            <AlertDialogAction className="hra-red" disabled={!message}
              onClick={() => { if (confirmType) { triggerAlarm(confirmType, message); setConfirmType(null); setCustomMsg("") } }}>
              Spustit alarm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
