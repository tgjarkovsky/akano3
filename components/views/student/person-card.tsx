"use client"

import type { ReactNode } from "react"

export function PersonCard({ name, isYou, badge }: { name: string; isYou?: boolean; badge: ReactNode }) {
  return (
    <li className="hra-person" aria-current={isYou ? "true" : undefined}>
      <span><b>{name}</b>{isYou && " (ty)"}</span>
      {badge}
    </li>
  )
}
