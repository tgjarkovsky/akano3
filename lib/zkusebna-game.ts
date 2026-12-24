import { CHARACTERS, INITIAL_POINT_LOG } from "./data.ts"
import { resolveTargetCharacters, teamsOfChars, type RunMapping } from "./point-resolution.ts"
import type { PointEntry } from "./types.ts"

// Ukázková rozehraná hra pro Zkušebnu. Součty bodů se počítají z logu, takže
// žebříček, „Moje body“ i graf sedí dohromady. Čistá logika bez databáze.

const PLAYERS = CHARACTERS.filter(c => c.role === "student" || c.role === "ruze")
const RUZE = CHARACTERS.find(c => c.role === "ruze")
const POOL = 20

type Draft = Omit<PointEntry, "id" | "resolvedTeamIds" | "resolvedCharacterIds">
export type PlayedEntry = Omit<PointEntry, "id" | "resolvedCharacterIds"> & { resolvedCharacterIds: string[] }
export type PlayedGame = { log: PlayedEntry[]; points: Record<string, number>; pools: Record<string, number> }

export function playedGame(now: Date, mapping?: RunMapping): PlayedGame {
  const last = Math.max(...INITIAL_POINT_LOG.map(e => e.timestamp.getTime()))
  const shift = now.getTime() - 10 * 60_000 - last
  const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000)
  const students = PLAYERS.filter(c => c.role === "student")

  let nudge = 0
  const drafts: Draft[] = INITIAL_POINT_LOG.flatMap((e): Draft[] => {
    const timestamp = new Date(e.timestamp.getTime() + shift)
    if (e.sourceRole !== "ruze") {
      return [{ timestamp, sourceRole: e.sourceRole, sourceCharacterId: e.sourceCharacterId, targetType: e.targetType, targetId: e.targetId, amount: e.amount, actionType: e.actionType, note: e.note }]
    }
    // Růže smí ve hře jen ±5 bodů jednomu studentovi, ukázka to dodrží.
    if (!RUZE) return []
    const target = students[(nudge * 7) % students.length]
    const [amount, actionType] = ([[5, "simulation"], [-3, "mission_fail"], [4, "informant"], [-5, "mission_fail"]] as const)[nudge++ % 4]
    return [{ timestamp, sourceRole: "ruze", sourceCharacterId: RUZE.id, targetType: "student", targetId: target.id, amount, actionType }]
  })

  // Body za hodinu si nevyzvednou všichni, dary jdou napříč týmy.
  PLAYERS.forEach((c, i) => {
    if (i % 3 === 0) return
    drafts.push({ timestamp: minutesAgo(600 - i), sourceRole: "student", sourceCharacterId: c.id, targetType: "student", targetId: c.id, amount: 5, actionType: "lesson", note: "Body za hodinu" })
  })
  PLAYERS.forEach((c, i) => {
    if (i % 4 !== 0) return
    const to = PLAYERS[(i + 5) % PLAYERS.length]
    drafts.push({ timestamp: minutesAgo(200 - i * 5), sourceRole: "student", sourceCharacterId: c.id, targetType: "student", targetId: to.id, amount: 2 + (i % 5), actionType: "peer_gift", note: `Dar od ${c.name} pro ${to.name}` })
  })

  const points: Record<string, number> = Object.fromEntries(PLAYERS.map(c => [c.id, 0]))
  const pools: Record<string, number> = Object.fromEntries(PLAYERS.map(c => [c.id, POOL]))
  const log = drafts
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    .map((d): PlayedEntry => {
      const resolvedCharacterIds = resolveTargetCharacters(d.targetType, d.targetId, mapping)
      for (const id of resolvedCharacterIds) points[id] += d.amount
      if (d.actionType === "peer_gift") pools[d.sourceCharacterId] -= d.amount
      return { ...d, resolvedCharacterIds, resolvedTeamIds: teamsOfChars(resolvedCharacterIds) }
    })
  return { log, points, pools }
}
