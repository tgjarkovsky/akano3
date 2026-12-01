import type { Metadata } from "next"
import { emptyPrefs, type Prihlaska } from "@/lib/prihlaska"
import { getCatalog } from "@/lib/prihlaska-store"
import { PrihlaskaForm } from "@/components/prihlaska/prihlaska-form"
import { PlayerRun } from "@/components/prihlaska/player-run"

// Ukázka stránky přijatého hráče: blok „Tvůj běh“ nad vyplněnou přihláškou.
// Vymyšlená data, jen ke čtení; nahrávání fotky tu nefunguje.

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Ukázka přihlášky · Akano3",
  robots: { index: false, follow: false },
}

const SAMPLE: Prihlaska = {
  firstName: "Tereza",
  lastName: "Ukázková",
  nickname: "Terka",
  email: "terka@example.com",
  phone: "+420 600 000 000",
  run: "first",
  substitute: "until-event",
  newsletter: "yes",
  paths: { adult: false, team: false, student: true },
  genderPref: "any",
  team: { mates: "", solo: false, picks: {} },
  prefs: emptyPrefs(),
  visionImpaired: false,
  noteCasting: "",
  noteOrg: "",
  consent: true,
  sensitiveOk: true,
}

export default async function PrihlaskaUkazkaPage() {
  const catalog = await getCatalog()
  const entry = catalog.characters[0]
  const above = (
    <PlayerRun token="ukazka" info={{
      runName: "1. běh",
      runDate: "22.–25. července 2027",
      characterName: entry?.name ?? "Aiko Takeda",
      motto: entry?.motto?.text,
      facts: entry?.facts ?? [],
      paidAt: null,
      photoAt: null,
    }} />
  )
  return <PrihlaskaForm catalog={catalog} initial={SAMPLE} token="ukazka" editable={false} above={above} />
}
