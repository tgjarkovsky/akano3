"use client"

import React, { useState, useMemo } from "react"
import { IconSearch, IconX, IconDownload } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useGame } from "@/lib/game-context"
import { TEAMS } from "@/lib/data"
import { ACTION_LABELS, OTHER_ACTION } from "@/lib/constants"
import { formatDateTime, getCharName, getTargetName, getTeamName } from "@/lib/utils"
import { ROLE_LABELS, RoleBadge } from "@/components/shared/badges"
import { TeamIcon } from "@/components/shared/team-icon"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { downloadText } from "@/lib/download"
import { fakeTeacher, hashId, shownSourceId, shownSourceRole } from "@/lib/ruze-mask"
import { buildReversal, isReversal, isReversed, shownNote } from "@/lib/point-resolution"
import type { ActionType, PointEntry, Role } from "@/lib/types"

// Růže masquerade: her entries display a fake teacher (lib/ruze-mask.ts)
// and occasionally glitch pink to reveal her.
function SourceCell({ id, sourceCharacterId, sourceRole }: { id: string; sourceCharacterId: string; sourceRole: Role }) {
  if (sourceRole !== "ruze") {
    return <span className="hra-source">{getCharName(sourceCharacterId)} <RoleBadge role={sourceRole} /></span>
  }
  const h = hashId(id)
  const fake = fakeTeacher(id)
  // randomized cycle per entry: 7–13s period, phase-shifted — rows blip out of sync
  const timing = { animationDuration: `${7 + (h % 7)}s`, animationDelay: `${(h >> 3) % 13}s` }
  return (
    <span className="hra-source">
      <span className="mask-blip" style={timing}>{fake?.name ?? "???"}</span>
      <img src="/ruze-rose.png" alt="" className="mask-blip-rose" style={timing} />
      <RoleBadge role="teacher" />
    </span>
  )
}

export function TransactionLog({
  maxRows, canExport = false, hideFilters = false,
}: {
  maxRows?: number; canExport?: boolean; hideFilters?: boolean
}) {
  const { pointLog, currentUser, assignPoints } = useGame()
  const isGM = currentUser?.role === "gm"
  const [reversing, setReversing] = useState<PointEntry | null>(null)
  const [filterRole,   setFilterRole]   = useState("")
  const [filterAction, setFilterAction] = useState("")
  const [filterTeam,   setFilterTeam]   = useState("")
  const [search,       setSearch]       = useState("")

  const filtered = useMemo(() => {
    let rows = [...pointLog]
    // Učitel hledá jen v tom, co v tabulce vidí, jinak by filtr nebo hledání Růži prozradily. GM najde i pravé jméno.
    if (filterRole)   rows = rows.filter(e => (isGM ? e.sourceRole : shownSourceRole(e)) === filterRole)
    if (filterAction) rows = rows.filter(e => e.actionType === filterAction)
    if (filterTeam)   rows = rows.filter(e => e.resolvedTeamIds.includes(filterTeam))
    if (search)       rows = rows.filter(e =>
      (e.note ?? "").toLowerCase().includes(search.toLowerCase()) ||
      getCharName(shownSourceId(e)).toLowerCase().includes(search.toLowerCase()) ||
      (isGM && getCharName(e.sourceCharacterId).toLowerCase().includes(search.toLowerCase()))
    )
    if (maxRows) rows = rows.slice(0, maxRows)
    return rows
  }, [pointLog, filterRole, filterAction, filterTeam, search, maxRows, isGM])

  const handleExport = () => {
    const header = "Čas,Kdo,Role,Typ,Cíl,Týmy,Body,Poznámka"
    const rows = filtered.map(e =>
      [formatDateTime(e.timestamp), getCharName(e.sourceCharacterId), e.sourceRole,
       ACTION_LABELS[e.actionType] ?? OTHER_ACTION, getTargetName(e.targetType, e.targetId),
       e.resolvedTeamIds.map(getTeamName).join("|"), e.amount, e.note ?? ""].join(",")
    )
    downloadText("akano3-log.csv", [header, ...rows].join("\n"))
  }

  const confirmReversal = () => {
    if (!reversing || !currentUser) return
    assignPoints({ sourceRole: currentUser.role, sourceCharacterId: currentUser.id, ...buildReversal(reversing) })
    setReversing(null)
  }

  return (
    <div>
      {!hideFilters && (
        <div className="hra-filters">
          <div className="hra-search">
            <IconSearch size={18} aria-hidden />
            <Input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Hledej…" aria-label="Hledat v logu" />
          </div>
          <Select value={filterRole} onValueChange={(v) => setFilterRole(v ?? "")}>
            <SelectTrigger aria-label="Role"><SelectValue>{(v: string) => v ? ROLE_LABELS[v as Role] : "Role"}</SelectValue></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Všechny role</SelectItem>
              {(["gm","teacher","ruze","student"] as const).filter(r => isGM || r !== "ruze").map(r => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterAction} onValueChange={(v) => setFilterAction(v ?? "")}>
            <SelectTrigger aria-label="Typ akce"><SelectValue>{(v: string) => v ? ACTION_LABELS[v as ActionType] ?? v : "Typ akce"}</SelectValue></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Všechny typy</SelectItem>
              {Object.entries(ACTION_LABELS).map(([k,v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterTeam} onValueChange={(v) => setFilterTeam(v ?? "")}>
            <SelectTrigger aria-label="Tým"><SelectValue>{(v: string) => v ? getTeamName(v) : "Tým"}</SelectValue></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Všechny týmy</SelectItem>
              {TEAMS.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
          {(filterRole || filterAction || filterTeam || search) && (
            <button className="hra-btn" onClick={() => { setFilterRole(""); setFilterAction(""); setFilterTeam(""); setSearch("") }}>
              <IconX size={16} /> Smazat filtry
            </button>
          )}
          {canExport && <button className="hra-btn" onClick={handleExport}><IconDownload size={16} /> Export CSV</button>}
        </div>
      )}

      {filtered.length === 0 ? <p className="hra-empty">Žádné záznamy.</p> : (
        <Table className="hra-table">
          <TableHeader>
            <TableRow>
              {["Body","Za co","Komu","Kdo zadal","Čas"].map(h => <TableHead key={h}>{h}</TableHead>)}
              {isGM && <TableHead><span className="sr-only">Storno</span></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(e => {
              const reversed = isReversed(e, pointLog)
              return (
                <TableRow key={e.id}>
                  <TableCell>
                    <span className="hra-amount" data-sign={e.amount < 0 ? "minus" : "plus"} data-off={reversed || undefined}>
                      {e.amount > 0 ? "+" : ""}{e.amount}
                    </span>
                  </TableCell>
                  <TableCell className="hra-wrap">
                    <b>{ACTION_LABELS[e.actionType] ?? OTHER_ACTION}</b>
                    {e.note && <p className="hra-small">{shownNote(e)}</p>}
                  </TableCell>
                  <TableCell className="hra-wrap">
                    {e.targetType === "team"
                      ? <b className="hra-team"><TeamIcon teamId={e.targetId} /> {getTargetName(e.targetType, e.targetId)}</b>
                      : <>
                          <b>{getTargetName(e.targetType, e.targetId)}</b>
                          <p className="hra-small hra-teams">
                            {e.resolvedTeamIds.map(t => <span key={t} className="hra-team"><TeamIcon teamId={t} /> {getTeamName(t)}</span>)}
                          </p>
                        </>}
                  </TableCell>
                  <TableCell><SourceCell id={e.id} sourceCharacterId={e.sourceCharacterId} sourceRole={e.sourceRole} /></TableCell>
                  <TableCell>{formatDateTime(e.timestamp)}</TableCell>
                  {isGM && (
                    <TableCell>
                      {!isReversal(e) && !reversed && <button className="hra-btn" onClick={() => setReversing(e)}>Stornovat</button>}
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
      {!maxRows && filtered.length > 0 && <p className="hra-small hra-count">Záznamů: {filtered.length}</p>}

      <AlertDialog open={!!reversing} onOpenChange={(open) => { if (!open) setReversing(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stornovat záznam?</AlertDialogTitle>
            <AlertDialogDescription>
              {reversing && `Vytvoří se protizáznam ${-reversing.amount > 0 ? "+" : ""}${-reversing.amount} pro ${getTargetName(reversing.targetType, reversing.targetId)}.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Zrušit</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReversal}>Stornovat</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
