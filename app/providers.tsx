"use client"

import React from "react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { usePathname } from "next/navigation"
import { GameProvider } from "@/lib/game-context"
import { ErrorBoundary } from "@/components/shared/error-boundary"

export function Providers({ children }: { children: React.ReactNode }) {
  // Spis hráče nepotřebuje stav hry, nemá se proto každé 2 s ptát serveru.
  const pathname = usePathname()
  if (pathname?.startsWith("/spis/")) return <ErrorBoundary>{children}</ErrorBoundary>
  return (
    <ErrorBoundary>
      <TooltipProvider>
        <GameProvider>{children}</GameProvider>
      </TooltipProvider>
    </ErrorBoundary>
  )
}
