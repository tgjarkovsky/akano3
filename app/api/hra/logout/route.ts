import { endSession } from "@/lib/game-auth"

export const dynamic = "force-dynamic"

// POST /api/hra/logout — odhlásí postavu z tohohle zařízení. Povolení zařízení zůstává.
export async function POST() {
  try {
    await endSession()
    return new Response(null, { status: 204 })
  } catch (err) {
    console.error("[hra/logout]", err)
    return new Response("Server error", { status: 500 })
  }
}
