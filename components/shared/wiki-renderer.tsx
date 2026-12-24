"use client"

import React from "react"
import { romanNumeral } from "@/lib/utils"
import { parseBlocks, type Block } from "@/lib/wiki-blocks"
import { parseInlineLinks } from "@/lib/wiki-inline-links"

export type LinkState = "ok" | "locked" | "missing"

interface Props {
  content: string
  kaichiLevel: number
  onNavigate?: (slug: string) => void
  resolveLink?: (slug: string) => LinkState
}

interface LinkCtx {
  onNavigate?: (slug: string) => void
  resolveLink?: (slug: string) => LinkState
}

const InlineLinkContext = React.createContext<LinkCtx>({})

function renderLink(slug: string, label: string, key: string, ctx: LinkCtx): React.ReactNode {
  const state = ctx.onNavigate && ctx.resolveLink ? ctx.resolveLink(slug) : "missing"
  if (state === "locked") return <span key={key} className="wk-lock">███</span>
  if (state === "missing") return label
  return (
    <button key={key} onClick={() => ctx.onNavigate?.(slug)} className="wk-link">
      {label}
    </button>
  )
}

function renderMdLine(line: string, idx: number, ctx: LinkCtx): React.ReactNode {
  const inline = (t: string) => inlineFmt(t, ctx)
  // Headings
  if (line.startsWith("### ")) return <h3 key={idx} className="wk-h3">{inline(line.slice(4))}</h3>
  if (line.startsWith("## "))  return <h2 key={idx} className="wk-h2">{inline(line.slice(3))}</h2>
  if (line.startsWith("# "))   return <h1 key={idx} className="wk-h1">{inline(line.slice(2))}</h1>
  // HR
  if (line.match(/^---+$/)) return <hr key={idx} className="wk-hr" />
  // Bullet list
  if (line.startsWith("- ") || line.startsWith("* ")) {
    return (
      <div key={idx} className="wk-li">
        <span className="wk-dot">·</span>
        <span>{inline(line.slice(2))}</span>
      </div>
    )
  }
  // Numbered list
  const numMatch = line.match(/^(\d+)\. (.+)$/)
  if (numMatch) {
    return (
      <div key={idx} className="wk-li">
        <span className="wk-num">{numMatch[1]}.</span>
        <span>{inline(numMatch[2])}</span>
      </div>
    )
  }
  // Blockquote
  if (line.startsWith("> ")) {
    return (
      <div key={idx} className="wk-quote">
        {inline(line.slice(2))}
      </div>
    )
  }
  // Empty line
  if (!line.trim()) return <div key={idx} className="wk-gap" />
  // Normal paragraph
  return <p key={idx} className="wk-p">{inline(line)}</p>
}

function inlineFmt(text: string, ctx: LinkCtx): React.ReactNode {
  const segs = parseInlineLinks(text)
  if (!segs.some(s => s.type === "link")) return inlineStyle(text)
  return <>{segs.map((s, i) => s.type === "link"
    ? renderLink(s.slug, s.label, `l${i}`, ctx)
    : <React.Fragment key={`t${i}`}>{inlineStyle(s.text)}</React.Fragment>)}</>
}

function inlineStyle(text: string): React.ReactNode {
  // Parse **bold**, *italic*, `code`
  const parts: React.ReactNode[] = []
  const re = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g
  let last = 0, m: RegExpExecArray | null
  // eslint-disable-next-line no-cond-assign
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    if (m[2] != null) parts.push(<strong key={m.index}>{m[2]}</strong>)
    else if (m[3] != null) parts.push(<em key={m.index}>{m[3]}</em>)
    else if (m[4] != null) parts.push(<code key={m.index}>{m[4]}</code>)
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts.length === 1 && typeof parts[0] === "string" ? parts[0] : <>{parts}</>
}

function MdBlock({ lines, struck }: { lines: string[]; struck?: boolean }) {
  const ctx = React.useContext(InlineLinkContext)
  const body = <>{lines.map((l, i) => renderMdLine(l, i, ctx))}</>
  if (!struck) return body
  return (
    <div className="wk-struck">
      {body}
    </div>
  )
}

/** Štítek utajeného oddílu nebo revize. Kolečko se stupněm ukazuje jen Příprava. */
function LevelTag({ text, level }: { text: string; level: number }) {
  return (
    <div className="wk-tag">
      <span className="wk-level" aria-hidden>{romanNumeral(level)}</span>
      <span>{text} · ČIŠIKI {romanNumeral(level)}</span>
    </div>
  )
}

function RevisionBlock({ lines, requiredLevel }: { lines: string[]; requiredLevel: number }) {
  return (
    <div className="wk-note wk-revision">
      <LevelTag text="REVIZE" level={requiredLevel} />
      <MdBlock lines={lines} />
    </div>
  )
}

// Šířky začerněných řádků v procentech; pevné, aby se při překreslení neměnily.
const BARS = [96, 88, 99, 82, 93]

function RedactedBlock({ lines, requiredLevel, unlocked, struck }: {
  lines: string[]; requiredLevel: number; unlocked: boolean; struck?: boolean
}) {
  if (unlocked) {
    return (
      <div className="wk-note wk-secret">
        <LevelTag text="UTAJENO" level={requiredLevel} />
        <MdBlock lines={lines} struck={struck} />
      </div>
    )
  }

  // Calculate approximate height for black bars
  const charCount = lines.join(" ").length
  const barCount = Math.max(1, Math.min(6, Math.ceil(charCount / 80)))

  return (
    <div className="wk-locked">
      <p>███ VYŽADUJE ČIŠIKI {romanNumeral(requiredLevel)} ███</p>
      {Array.from({ length: barCount }).map((_, i) => (
        <div key={i} style={{ width: `${i === barCount - 1 ? 60 : BARS[i % BARS.length]}%` }} />
      ))}
    </div>
  )
}

/** Kolik sloupců chceme pro daný počet karet, aby žádná neosiřela. */
function sloupce(pocet: number): number {
  if (pocet % 3 === 0) return 3
  if (pocet % 2 === 0) return 2
  return Math.min(pocet, 3)
}

type CardBlockT = Extract<Block, { type: "card" }>

/** Sloučí sousední karty do jednoho pole, aby se vykreslily do společné mřížky. */
function groupCards(blocks: Block[]): (Block | CardBlockT[])[] {
  const out: (Block | CardBlockT[])[] = []
  for (const b of blocks) {
    if (b.type === "card") {
      const last = out[out.length - 1]
      if (Array.isArray(last)) last.push(b)
      else out.push([b])
    } else {
      out.push(b)
    }
  }
  return out
}

function CardBlock({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="wk-card">
      <div className="wk-card-title">{title}</div>
      <MdBlock lines={lines} />
    </div>
  )
}

export function WikiRenderer({ content, kaichiLevel, onNavigate, resolveLink }: Props) {
  const blocks = parseBlocks(content)
  return (
    <InlineLinkContext.Provider value={{ onNavigate, resolveLink }}>
    <div className="wk">
      {groupCards(blocks).map((block, i) => {
        if (Array.isArray(block)) {
          return (
            <div key={i} className="wk-cards" style={{
              // Počet sloupců se odvozuje od počtu karet, ne od šířky: jinak by
              // čtyři karty na širokém displeji vyšly 3+1 a jedna by osiřela.
              // minmax drží spodní hranici, takže na úzkém displeji zůstane jeden sloupec.
              gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${Math.floor(680 / sloupce(block.length))}px), 1fr))`,
            }}>
              {block.map((c, j) => <CardBlock key={j} title={c.title} lines={c.lines} />)}
            </div>
          )
        }
        switch (block.type) {
          case "md": {
            const struck = block.revisedAtLevel != null && kaichiLevel >= block.revisedAtLevel
            return <MdBlock key={i} lines={block.lines} struck={struck} />
          }
          case "secret": {
            const struck = block.revisedAtLevel != null && kaichiLevel >= block.revisedAtLevel
            return (
              <RedactedBlock
                key={i}
                lines={block.lines}
                requiredLevel={block.requiredLevel}
                unlocked={kaichiLevel >= block.requiredLevel}
                struck={struck}
              />
            )
          }
          case "revision":
            // Pod úrovní se revize nesmí projevit vůbec — ani jako černé pruhy.
            if (kaichiLevel < block.requiredLevel) return null
            return <RevisionBlock key={i} lines={block.lines} requiredLevel={block.requiredLevel} />
          case "card":
            // Karty řeší groupCards výše; sem se samostatná karta nedostane.
            return null
          default: {
            const exhaustive: never = block
            return exhaustive
          }
        }
      })}
    </div>
    </InlineLinkContext.Provider>
  )
}
