import { CHARACTERS } from "./data.ts"
import { ACTION_LABELS } from "./constants.ts"
import type { ActionType, Character, PointEntry, Role } from "./types.ts"

// Růže je tajná: body, které zadá, se v logu tváří, že je dal některý učitel.
// Který, určuje id záznamu, takže je na všech zařízeních stejný.

const TEACHERS = CHARACTERS.filter(c => c.role === "teacher")

export const hashId = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) }

export const fakeTeacher = (entryId: string): Character | undefined => TEACHERS[hashId(entryId) % TEACHERS.length]

/** Čí jméno ukázat hráčům u záznamu v logu. */
export const shownSourceId = (e: Pick<PointEntry, "id" | "sourceRole" | "sourceCharacterId">): string =>
  e.sourceRole === "ruze" ? fakeTeacher(e.id)?.id ?? "???" : e.sourceCharacterId

/** Jakou roli ukázat hráčům u záznamu v logu. */
export const shownSourceRole = (e: Pick<PointEntry, "sourceRole">): Role => e.sourceRole === "ruze" ? "teacher" : e.sourceRole

/**
 * Za co smí Růže body dát. Korekci zadává jen GM a dary jen studenti, u záznamu,
 * který se tváří jako od učitele, by ji obojí prozradilo.
 */
export const RUZE_ACTIONS = (Object.keys(ACTION_LABELS) as ActionType[]).filter(a => a !== "correction" && a !== "peer_gift")
