"use client"

import React from "react"
import { useGame } from "@/lib/game-context"

// Vzhled: .toast v globals.css (Příprava), .hra .toast v hra.css (hra).

export function ToastContainer() {
  const { toasts } = useGame()
  return (
    <div role="status" style={{ position:"fixed", bottom:24, right:24, zIndex:9999, display:"flex", flexDirection:"column", gap:8 }}>
      {toasts.map(t => <div key={t.id} className="toast toast-slide" data-type={t.type}>{t.message}</div>)}
    </div>
  )
}
