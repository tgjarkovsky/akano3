"use client"

import React, { useEffect, useRef } from "react"
import { IconX } from "@tabler/icons-react"
import { WikiRenderer, type LinkState } from "@/components/shared/wiki-renderer"
import type { WikiArticle, WikiLink } from "@/lib/types"

export function WikiReader({ articles, links, selectedSlug, onNavigate, onClose, kaichiLevel }: {
  articles: WikiArticle[]
  links: WikiLink[]
  selectedSlug: string | null
  onNavigate: (slug: string) => void
  onClose: () => void
  kaichiLevel: number
}) {
  const article = articles.find(a => a.slug === selectedSlug) ?? null

  const ref = useRef<HTMLDivElement>(null)

  // Každý článek začíná od začátku. Na úzkém displeji je pod mapou, tak k němu dojeď
  // (stejná hranice jako u .hra-wiki v app/hra.css).
  useEffect(() => {
    ref.current?.scrollTo(0, 0)
    if (window.matchMedia("(max-width: 860px)").matches) ref.current?.scrollIntoView()
  }, [selectedSlug])

  if (!article) return null

  const related = links.filter(l => l.fromSlug === article.slug || l.toSlug === article.slug)
  const titleOf = (slug: string) => articles.find(a => a.slug === slug)?.title ?? slug

  const resolveLink = (slug: string): LinkState => {
    const target = articles.find(a => a.slug === slug)
    if (!target) return "missing"
    return target.kaichiRequired > kaichiLevel ? "locked" : "ok"
  }

  return (
    <div className="hra-reader" ref={ref}>
      <div className="hra-reader-top">
        <p className="hra-small">{article.category}</p>
        <button className="hra-reader-close" onClick={onClose} aria-label="Zavřít článek"><IconX size={20} /></button>
      </div>
      <WikiRenderer content={article.content} kaichiLevel={kaichiLevel} onNavigate={onNavigate} resolveLink={resolveLink} />
      {related.length > 0 && (
        <div className="hra-related">
          <h3>Souvisí</h3>
          <ul>
            {related.map((l, i) => {
              const other = l.fromSlug === article.slug ? l.toSlug : l.fromSlug
              return (
                <li key={i}>
                  <button onClick={() => onNavigate(other)}>{titleOf(other)}</button>
                  {(l.locked || l.label) && <span className="hra-small">{l.locked ? "███" : l.label}</span>}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
