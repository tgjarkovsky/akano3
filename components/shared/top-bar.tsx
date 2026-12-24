"use client"

import React from "react"
import { IconMicrophone, IconMicrophoneOff, IconLogout, IconBellRinging } from "@tabler/icons-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useGame } from "@/lib/game-context"
import { RoleBadge } from "./badges"

function BroadcastButton() {
  const { broadcastActive, broadcastMine, setBroadcast } = useGame()
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          onClick={() => setBroadcast(!broadcastActive)}
          render={<button />}
          className={broadcastActive ? "hra-btn hra-btn-live" : "hra-btn"}
        >
          {broadcastActive
            ? <>{/* Kdo jiný vysílá, tu není: jméno by prozradilo Růži. */}<IconMicrophone size={16} /> {broadcastMine ? "Vysíláte živě" : "Vysílá se živě"}</>
            : <><IconMicrophoneOff size={16} /> Rozhlas</>}
        </TooltipTrigger>
        <TooltipContent>
          {broadcastActive ? "Zastavit vysílání" : "Spustit rozhlas"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export function TopBar({ showBroadcast = true, ruzeHidden = false }: { showBroadcast?: boolean; ruzeHidden?: boolean }) {
  const { currentUser, logout, alarmState } = useGame()
  const hacked = currentUser?.role === "ruze" && !ruzeHidden   // Růže vandalized the brand band (unless she's hiding)
  return (
    <header className="hra-top" style={hacked ? { borderBottom:"2px solid var(--pink-hot)" } : undefined}>
      <div className="hra-in">
        <div className="hra-top-side">
          <button onClick={logout} className="hra-brand" title="Odejít">
            <img src="/akano3-kruh.png" alt="" width={40} height={42} style={hacked ? { opacity:0.45 } : undefined} />
            <span style={hacked ? { opacity:0.45 } : undefined}>Akano3</span>
            {hacked && (
              /* rose sprayed across the logo — vandal sticker */
              <img src="/ruze-rose.png" alt="" style={{
                position:"absolute", left:-14, top:-8, height:56, width:"auto",
                transform:"rotate(-14deg)", pointerEvents:"none",
                filter:"drop-shadow(0 0 6px rgba(255,46,136,0.6))",
              }} />
            )}
          </button>
          {alarmState.active && (
            <span className="topbar-alarm hra-chip hra-chip-alarm"><IconBellRinging size={13} /> Alarm</span>
          )}
        </div>
        <div className="hra-top-side">
          {showBroadcast && <BroadcastButton />}
          {/* Student (i skrytá Růže) má jméno hned pod hlavičkou, tady by se opakovalo. */}
          {currentUser && (["gm", "teacher"].includes(currentUser.role) || hacked) && (
            <span className="hra-who">{currentUser.name} <RoleBadge role={currentUser.role} /></span>
          )}
          <button onClick={logout} className="hra-btn"><IconLogout size={16} /> Odejít</button>
        </div>
      </div>
    </header>
  )
}
