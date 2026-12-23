import type { Metadata } from "next"
import { getCatalog } from "@/lib/prihlaska-store"
import { signupOpen, SIGNUP_CLOSED } from "@/lib/prihlaska"
import { PrihlaskaForm } from "@/components/prihlaska/prihlaska-form"

// Veřejná přihláška na hru, do konce přihlašování. Medailonky se čtou z Přípravy → Texty.

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Přihláška · Akano3",
  description: "Přihláška na larp Akano3 a výběr postavy.",
}

export default async function PrihlaskaPage() {
  if (!signupOpen()) {
    return (
      <main className="pr" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="pr-sheet" style={{ maxWidth: 520, textAlign: "center" }}>
          <p className="pr-label">Akademie Akano</p>
          <h1 style={{ margin: "10px 0 14px", fontSize: "2rem" }}>{SIGNUP_CLOSED.title}</h1>
          <p style={{ margin: 0 }}>{SIGNUP_CLOSED.text}</p>
        </div>
      </main>
    )
  }
  const catalog = await getCatalog()
  return <PrihlaskaForm catalog={catalog} />
}
