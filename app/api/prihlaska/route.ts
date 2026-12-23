import { parsePrihlaska, signupOpen, SIGNUP_CLOSED } from "@/lib/prihlaska"
import { sendConfirmation } from "@/lib/prihlaska-mail"
import { backupPrihlaska } from "@/lib/prihlaska-backup"
import { createPrihlaska, PRIHLASKA_IDS } from "@/lib/prihlaska-store"
import { parseAvoidNote } from "@/lib/avoid-note"

export const dynamic = "force-dynamic"

const MAX_BODY = 64_000

// POST /api/prihlaska — veřejné odeslání přihlášky do konce přihlašování, vrací tajný odkaz na úpravy
export async function POST(req: Request) {
  try {
    if (!signupOpen()) return new Response(`${SIGNUP_CLOSED.title}. ${SIGNUP_CLOSED.text}`, { status: 403 })
    const raw = await req.text()
    if (raw.length > MAX_BODY) return new Response("Přihláška je příliš velká.", { status: 413 })
    const body = JSON.parse(raw || "null")
    const parsed = parsePrihlaska(body, PRIHLASKA_IDS)
    if (!parsed.ok) return new Response(parsed.error, { status: 400 })
    // citlivá odpověď jen při prvním odeslání a mimo zálohu (lib/avoid-note.ts)
    const { token, id } = await createPrihlaska(parsed.value, parseAvoidNote(body?.avoid))
    await backupPrihlaska("create", id, parsed.value)
    await sendConfirmation(parsed.value.email, parsed.value.nickname || parsed.value.firstName, `${new URL(req.url).origin}/prihlaska/${token}`)
    return Response.json({ token }, { status: 201 })
  } catch (err) {
    if (err instanceof SyntaxError) return new Response("Neplatná přihláška.", { status: 400 })
    console.error("[prihlaska POST]", err)
    return new Response("Server error", { status: 500 })
  }
}
