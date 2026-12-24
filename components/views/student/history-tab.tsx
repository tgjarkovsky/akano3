"use client"

import { useMemo } from "react"
import { useGame } from "@/lib/game-context"
import { shownNote } from "@/lib/point-resolution"
import { formatDateTime } from "@/lib/utils"
import { ACTION_LABELS, OTHER_ACTION } from "@/lib/constants"
import { characterHistory } from "@/lib/character-history"
import { LogRow } from "./log-row"

export function HistoryTab({ studentId }: { studentId: string }) {
  const { pointLog, characters } = useGame()
  const points = characters.find(c => c.id === studentId)?.points ?? 0
  const history = useMemo(() => characterHistory(pointLog, studentId, points), [pointLog, studentId, points])

  return (
    <>
      <div className="hra-head"><h2>Moje body</h2></div>
      {history.length === 0 ? <p className="hra-empty">Zatím žádné záznamy.</p> : (
        <ul className="hra-log">
          {history.map(({ entry: e, amount, runningTotal, reversed, isReversal }) => (
            <LogRow key={e.id} amount={amount} off={reversed}
              title={<>{ACTION_LABELS[e.actionType] ?? OTHER_ACTION}{reversed && " · stornováno"}{isReversal && " · protizáznam"}</>}
              sub={shownNote(e)} side={`Celkem ${runningTotal}`} when={formatDateTime(e.timestamp)} />
          ))}
        </ul>
      )}
    </>
  )
}
