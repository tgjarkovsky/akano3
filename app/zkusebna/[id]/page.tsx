import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getZkusebnaSession } from "@/lib/game-auth"
import { CharacterApp } from "@/components/views/character-app"
import { ZkusebnaBar } from "@/components/panels/zkusebna/zkusebna-bar"

// Zkušebna: stejná obrazovka, jakou vidí postava ve hře, nad zkušebním během.
// Přístup dává Příprava → Zkušebna, postavu určuje adresa.

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Zkušebna · Akano3",
  robots: { index: false, follow: false },
}

export default async function ZkusebnaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!await getZkusebnaSession(id)) redirect("/priprava")
  return <>
    <ZkusebnaBar characterId={id} />
    <CharacterApp id={id} />
  </>
}
