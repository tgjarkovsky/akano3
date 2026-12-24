"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { IconListDetails, IconMap2, IconSearch } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import { WikiIndex } from "@/components/panels/wiki-index"
import { WikiMap } from "@/components/panels/wiki-map"
import { WikiReader } from "@/components/panels/wiki-reader"
import { computeLayout } from "@/lib/wiki-map-layout"
import { matchesQuery } from "@/lib/wiki-search"
import { zkusebnaHeaders } from "@/lib/zkusebna"
import type { WikiArticle, WikiLink } from "@/lib/types"

export function WikiPanel({ characterId, kaichiLevel, kaichiOverride }: {
  characterId: string; kaichiLevel: number
  // knihovní view: obsah se gatuje zadaným stupněm místo kaichi postavy
  kaichiOverride?: number
}) {
  const effectiveKaichi = kaichiOverride ?? kaichiLevel
  const [articles, setArticles] = useState<WikiArticle[]>([])
  const [links,    setLinks]    = useState<WikiLink[]>([])
  const [loading,  setLoading]  = useState(true)
  const [tab,      setTab]      = useState<"map" | "index">("map")
  const [query,    setQuery]    = useState("")
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(kaichiOverride !== undefined
        ? `/api/wiki?kaichi=${kaichiOverride}`
        : `/api/wiki?characterId=${characterId}`, { headers: zkusebnaHeaders() ?? {} })
      if (res.ok) {
        const data: { articles: WikiArticle[]; links: WikiLink[] } = await res.json()
        setArticles(data.articles)
        setLinks(data.links)
      }
    } finally {
      setLoading(false)
    }
  }, [characterId, kaichiOverride])

  useEffect(() => { load() }, [load])

  const layout = useMemo(() => computeLayout(articles, links), [articles, links])
  const matchedSlugs = useMemo(
    () => new Set(articles.filter(a => matchesQuery(a, query)).map(a => a.slug)),
    [articles, query],
  )

  if (loading) return <p className="hra-empty" role="status">Načítám…</p>
  if (articles.length === 0) return <p className="hra-empty">Zatím žádné informace k dispozici.</p>

  const tabs = [
    { key: "map" as const,   label: "Mapa",     Icon: IconMap2 },
    { key: "index" as const, label: "Rejstřík", Icon: IconListDetails },
  ]
  // Článek se otevře vedle mapy. Dokud není vybraný, má mapa celou šířku.
  const open = articles.some(a => a.slug === selectedSlug)

  return (
    <>
      <div className="hra-head">
        <div className="hra-pills" role="group" aria-label="Zobrazení">
          {tabs.map(({ key, label, Icon }) => (
            <button key={key} className="hra-pill" aria-pressed={tab === key} onClick={() => setTab(key)}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        <label className="hra-search">
          <IconSearch size={18} aria-hidden />
          <Input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Hledej…" aria-label="Hledat v článcích" />
        </label>
      </div>

      {tab === "index" ? (
        <WikiIndex articles={articles} kaichiLevel={effectiveKaichi} query={query} />
      ) : (
        <div className="hra-wiki" data-open={open || undefined}>
          <WikiMap
            layout={layout}
            links={links}
            selectedSlug={selectedSlug}
            onSelect={setSelectedSlug}
            matchedSlugs={matchedSlugs}
            queryActive={query.trim() !== ""}
          />
          {open && (
            <WikiReader
              articles={articles}
              links={links}
              selectedSlug={selectedSlug}
              onNavigate={setSelectedSlug}
              onClose={() => setSelectedSlug(null)}
              kaichiLevel={effectiveKaichi}
            />
          )}
        </div>
      )}
    </>
  )
}
