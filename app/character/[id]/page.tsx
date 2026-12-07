import { redirect } from "next/navigation"
import { getGameSession } from "@/lib/game-auth"
import { CharacterApp } from "@/components/views/character-app"

// Herní panel postavy. Postava se bere z přihlášení (cookie relace na povoleném
// zařízení), ne z adresy: /character/GM1 bez přihlášení vrátí na úvod.

export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getGameSession()
  if (!session) redirect("/")
  if (session.characterId !== id) redirect(`/character/${session.characterId}`)
  return <CharacterApp id={id} />
}
