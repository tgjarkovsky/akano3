"use client"

import { useState } from "react"
import { SITUATIONS, type Situation } from "@/lib/zkusebna"

/** Nastaví situaci ve zkušebním běhu. Otevřené role si ji samy načtou do dvou sekund. */
export function useSituation() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const set = async (situation: Situation) => {
    setBusy(true)
    setMessage("Nastavuju…")
    try {
      const res = await fetch("/api/zkusebna", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "set", situation }),
      })
      setMessage(res.ok ? `Hotovo: ${SITUATIONS.find(s => s.value === situation)!.label}`
        : res.status < 500 ? await res.text() : "Nepodařilo se nastavit, zkus to znovu.")
    } catch {
      setMessage("Chyba sítě, zkus to znovu.")
    } finally {
      setBusy(false)
    }
  }
  return { busy, message, set }
}
