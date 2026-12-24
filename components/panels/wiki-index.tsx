"use client"

import React, { useState } from "react"
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react"
import { WikiRenderer } from "@/components/shared/wiki-renderer"
import { matchesQuery } from "@/lib/wiki-search"
import { romanNumeral } from "@/lib/utils"
import type { WikiArticle } from "@/lib/types"

export function WikiIndex({ articles, kaichiLevel, query }: {
  articles: WikiArticle[]; kaichiLevel: number; query: string
}) {
  const [expanded,       setExpanded]       = useState<string | null>(null)
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    () => new Set(articles.length > 0 ? [articles[0].category] : []),
  )

  function toggleCategory(cat: string) {
    setOpenCategories(prev => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat); else next.add(cat)
      return next
    })
  }

  const filtered = articles.filter(a => matchesQuery(a, query))
  const searching = query.trim() !== ""
  const categories = [...new Set(filtered.map(a => a.category))]

  if (filtered.length === 0) return <p className="hra-empty">Nic nenalezeno.</p>

  return (
    <div className="hra-index">
      {categories.map(cat => {
        const catArticles = filtered.filter(a => a.category === cat)
        const isOpen = searching || openCategories.has(cat)
        return (
          <section key={cat}>
            <h2>
              <button aria-expanded={isOpen} onClick={() => toggleCategory(cat)}>
                {isOpen ? <IconChevronDown size={18} /> : <IconChevronRight size={18} />}
                <span>{cat}</span>
                <span className="hra-small">
                  {catArticles.length} {catArticles.length === 1 ? "článek" : catArticles.length < 5 ? "články" : "článků"}
                </span>
              </button>
            </h2>
            {isOpen && (
              <ul>
                {catArticles.map(article => {
                  const isArticleOpen = expanded === String(article.id)
                  return (
                    <li key={article.id}>
                      <button aria-expanded={isArticleOpen} onClick={() => setExpanded(isArticleOpen ? null : String(article.id))}>
                        {isArticleOpen ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
                        <span>{article.title}</span>
                        {article.kaichiRequired > 0 && (
                          <span className="hra-chip hra-chip-ink">čišiki {romanNumeral(article.kaichiRequired)}</span>
                        )}
                      </button>
                      {isArticleOpen && (
                        <div className="hra-article"><WikiRenderer content={article.content} kaichiLevel={kaichiLevel} /></div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}
