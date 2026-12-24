"use client"

import type { ReactNode } from "react"

/** Řádek s body: kolik, za co a kdy. Stornovaný záznam má číslo škrtnuté a bez plochy. */
export function LogRow({ amount, off, title, sub, side, when }: {
  amount: number; off?: boolean; title: ReactNode; sub?: ReactNode; side?: ReactNode; when: string
}) {
  return (
    <li className="hra-log-row">
      <span className="hra-amount" data-sign={amount < 0 ? "minus" : "plus"} data-off={off || undefined}>
        {amount > 0 ? "+" : ""}{amount}
      </span>
      <div>
        <p><b>{title}</b></p>
        {sub && <p className="hra-small">{sub}</p>}
      </div>
      <div className="hra-log-side">
        {side && <p><b>{side}</b></p>}
        <p className="hra-small">{when}</p>
      </div>
    </li>
  )
}
