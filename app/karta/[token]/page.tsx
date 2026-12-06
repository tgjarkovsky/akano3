import type { Metadata } from "next"
import type { ReactNode } from "react"
import { getCatalog, getPrihlaskaByToken, isPrihlaskaToken } from "@/lib/prihlaska-store"
import { CANCELLED } from "@/lib/prihlaska"
import { getPlayerRun, getRunCast } from "@/lib/cast-store"
import { publishedSpisToken } from "@/lib/spis-store"
import { formatRunDate } from "@/lib/character-doc"
import { CHARACTERS } from "@/lib/data"
import { PlayerRun } from "@/components/prihlaska/player-run"

// Karta přijatého hráče: postava, platba, fotka, obsazení běhu a odkaz na spis.
// Stejný tajný token jako přihláška; platí jen po zveřejnění obsazení běhu.

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Karta hráče · Akano3",
  robots: { index: false, follow: false },
  // tajný odkaz nesmí odejít v hlavičce Referer
  referrer: "no-referrer",
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="pr">
      <header className="pr-top">
        <div className="pr-top-in">
          <span className="pr-brand">
            {/* eslint-disable-next-line @next/next/no-img-element -- malé logo jako v přihlášce */}
            <img src="/akano3-kruh.png" alt="" width={40} height={42} />
            <span><b>Akano3</b> · Karta hráče</span>
          </span>
        </div>
      </header>
      <div className="pr-desk">{children}</div>
    </div>
  )
}

export default async function KartaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const run = isPrihlaskaToken(token) ? await getPlayerRun(token) : null
  if (!run && isPrihlaskaToken(token) && (await getPrihlaskaByToken(token))?.deletedAt) {
    return (
      <Shell>
        <main className="pr-sheet" style={{ maxWidth: 560 }}>
          <h1 style={{ margin: "0 0 14px", fontSize: "2rem" }}>{CANCELLED.title}</h1>
          <p style={{ margin: 0 }}>{CANCELLED.text}</p>
        </main>
      </Shell>
    )
  }
  if (!run) {
    return (
      <Shell>
        <main className="pr-sheet" style={{ maxWidth: 560 }}>
          <h1 style={{ margin: "0 0 14px", fontSize: "2rem" }}>Karta zatím není</h1>
          <p style={{ margin: 0 }}>Karta hráče se ukáže, až zveřejníme obsazení tvého běhu. Když ti přišel mail o přijetí a karta se neotevře, napiš organizátorům.</p>
        </main>
      </Shell>
    )
  }

  const [catalog, cast, spisToken] = await Promise.all([getCatalog(), getRunCast(run.runId), publishedSpisToken(run.runId, run.characterId)])
  const entries = [...catalog.characters, ...catalog.adults]
  const nameOf = (id: string) => entries.find(e => e.id === id)?.name ?? CHARACTERS.find(c => c.id === id)?.name ?? id
  const order = (id: string) => CHARACTERS.findIndex(c => c.id === id)
  const entry = entries.find(e => e.id === run.characterId)

  return (
    <Shell>
      <PlayerRun token={token} info={{
        runName: run.runName,
        runDate: formatRunDate(run.startsOn, run.endsOn),
        characterName: nameOf(run.characterId),
        motto: entry?.motto?.text,
        facts: entry?.facts ?? [],
        paidAt: run.paidAt,
        photoAt: run.photoAt,
      }} />

      <section className="pr-sheet" aria-labelledby="karta-spis">
        <h2 id="karta-spis" style={{ fontSize: "1.5rem", marginBottom: 10 }}>Spis postavy</h2>
        {spisToken
          ? <a className="pr-btn pr-btn-primary" href={`/spis/${spisToken}`}>Otevřít spis</a>
          : <p style={{ margin: 0 }}>Spis ještě připravujeme. Až ho zveřejníme, odkaz najdeš tady.</p>}
      </section>

      <section className="pr-sheet" aria-labelledby="karta-cast">
        <h2 id="karta-cast" style={{ fontSize: "1.5rem", marginBottom: 16 }}>Obsazení běhu</h2>
        <ul className="pr-cast">
          {cast.sort((a, b) => order(a.characterId) - order(b.characterId)).map(m => (
            <li key={m.characterId} aria-current={m.characterId === run.characterId ? "true" : undefined}>
              {m.photoAt
                // eslint-disable-next-line @next/next/no-img-element -- soukromá fotka přes tajný odkaz, bez optimalizace
                ? <img src={`/api/karta/${token}/foto/${m.characterId}?v=${encodeURIComponent(m.photoAt)}`} alt={`Fotka: ${m.playerName}`} loading="lazy" />
                : <div className="pr-cast-empty">Bez fotky</div>}
              <b>{nameOf(m.characterId)}</b>
              <span>{m.playerName}</span>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  )
}
