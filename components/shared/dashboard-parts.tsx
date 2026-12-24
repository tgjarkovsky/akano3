"use client"

import React, { useState } from "react"
import { IconPlus } from "@tabler/icons-react"
import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { PointAssignmentForm } from "@/components/panels/point-assignment"

export function PointAssignmentSheet({ canCorrect }: { canCorrect?: boolean }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetTrigger
        render={<button />}
        className="hra-btn hra-btn-main"
      >
        <IconPlus size={16} /> Zadat body
      </SheetTrigger>
      <SheetContent style={{ backgroundColor:"var(--c-bg)", borderLeft:"1px solid var(--c-border)", minWidth:380 }}>
        <SheetHeader>
          <SheetTitle style={{ color:"var(--c-text)" }}>Zadat body</SheetTitle>
        </SheetHeader>
        <div style={{ padding:"0 16px 16px", overflowY:"auto" }}>
          <PointAssignmentForm onClose={() => setSheetOpen(false)} canCorrect={canCorrect} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

export type DashboardTab = { value: string; label: string; Icon: React.ElementType }

/** Záložky na pozadí role; aktivní navazuje na .hra-sheet pod nimi. */
export function DashboardTabsList({ tabs, fit }: { tabs: DashboardTab[]; fit?: boolean }) {
  return (
    <TabsList className={fit ? "hra-tabs hra-tabs-fit" : "hra-tabs"}>
      {tabs.map(({ value, label, Icon }) => (
        <TabsTrigger key={value} value={value}><Icon size={18} /> {label}</TabsTrigger>
      ))}
    </TabsList>
  )
}

export function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor:"var(--c-bg-section)", border:"1px solid var(--c-border)", borderRadius:10, padding:20 }}>
      <p style={{ color:"var(--c-accent)", fontSize:"0.8rem", letterSpacing:"0.08em", marginBottom:12 }}>{title}</p>
      {children}
    </div>
  )
}
