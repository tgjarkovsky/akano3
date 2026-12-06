import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { canEdit } from "@/lib/prihlaska"
import { getCatalog, getPrihlaskaByToken, isPrihlaskaToken } from "@/lib/prihlaska-store"
import { PrihlaskaForm } from "@/components/prihlaska/prihlaska-form"
import { getPlayerRun } from "@/lib/cast-store"
import { CANCELLED } from "@/lib/prihlaska"

// Úprava odeslané přihlášky přes tajný odkaz. Po konci přihlašování jen ke čtení.
// Přijatý hráč po zveřejnění obsazení běhu patří na Kartu hráče (stejný token).

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Moje přihláška · Akano3",
  robots: { index: false, follow: false },
  // tajný odkaz nesmí odejít v hlavičce Referer
  referrer: "no-referrer",
}

export default async function PrihlaskaEditPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const found = isPrihlaskaToken(token) ? await getPrihlaskaByToken(token) : null
  if (!found || found.deletedAt) {
    return (
      <main className="pr" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="pr-sheet" style={{ maxWidth: 520, textAlign: "center" }}>
          <p className="pr-label">Akademie Akano</p>
          {found
            ? <><h1 style={{ margin: "10px 0 14px", fontSize: "2rem" }}>{CANCELLED.title}</h1><p style={{ margin: 0 }}>{CANCELLED.text}</p></>
            : <><h1 style={{ margin: "10px 0 14px", fontSize: "2rem" }}>Odkaz neplatí</h1><p style={{ margin: 0 }}>Tahle přihláška neexistuje. Zkontroluj odkaz, nebo napiš organizátorům.</p></>}
        </div>
      </main>
    )
  }
  if (await getPlayerRun(token)) redirect(`/karta/${token}`)
  const catalog = await getCatalog()
  return <PrihlaskaForm catalog={catalog} initial={found.data} token={token} editable={canEdit()} />
}
