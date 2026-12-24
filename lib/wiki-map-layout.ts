import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type Simulation } from "d3-force"
import type { WikiArticle, WikiLink } from "@/lib/types"

export interface MapNode { slug: string; title: string; category: string; x: number; y: number; r: number }
export interface MapHull { category: string; x: number; y: number; width: number; height: number }
// dx, dy: o kolik je layout posunutý proti CLUSTER_CENTERS (živá simulace je musí posunout stejně)
export interface MapLayout { nodes: MapNode[]; hulls: MapHull[]; width: number; height: number; dx: number; dy: number }

// Jediný ručně laděný vstup mapy: středy shluků kategorií (plátno na šířku, ~1200×800).
export const CLUSTER_CENTERS: Record<string, { x: number; y: number }> = {
  "Akano3":           { x: 590, y: 340 },
  "Lovci":            { x: 1010, y: 150 },
  "Historie":         { x: 200, y: 160 },
  "Svět":             { x: 160, y: 560 },
  "Řád a společnost": { x: 520, y: 690 },
  "Monstra":          { x: 880, y: 690 },
  "Džunkin":          { x: 1060, y: 500 },
}
const FALLBACK_CENTER = { x: 600, y: 400 }
const HULL_PADDING = 18
const HULL_GAP = 22
// Popisky na mapě: 16 jednotek, řádek po 17 (viz .hra-map-node v app/hra.css a wiki-map.tsx).
const LABEL_CHAR = 4.4   // polovina průměrné šířky znaku
const LABEL_LINE = 17

export type SimNode = MapNode & { index?: number; vx?: number; vy?: number; fx?: number | null; fy?: number | null }

// Popisek uzlu: bez závorek s letopočty, delší názvy zalomené na dva řádky.
export function wrapTitle(title: string): string[] {
  const t = title.replace(/\s*\(.*\)\s*$/, "")
  if (t.length <= 14) return [t]
  const mid = t.length / 2
  let best = -1
  for (let i = 0; i < t.length; i++) {
    if (t[i] === " " && (best === -1 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  }
  if (best === -1) return [t]
  return [t.slice(0, best), t.slice(best + 1)]
}

// Kolizní poloměr počítá i se šířkou popisku, ne jen s kruhem uzlu.
export function labelCollideRadius(n: { r: number; title: string }): number {
  const maxLine = Math.max(...wrapTitle(n.title).map(l => l.length))
  return Math.max(n.r + 26, maxLine * LABEL_CHAR + 4)
}

// Jedna sada sil pro statický výpočet i živou simulaci v prohlížeči.
export function createSimulation(nodes: SimNode[], links: WikiLink[], dx = 0, dy = 0): Simulation<SimNode, undefined> {
  const bySlug = new Set(nodes.map(n => n.slug))
  const simLinks = links
    .filter(l => bySlug.has(l.fromSlug) && bySlug.has(l.toSlug))
    .map(l => ({ source: l.fromSlug, target: l.toSlug }))
  const category = new Map(nodes.map(n => [n.slug, n.category]))
  return forceSimulation(nodes)
    .force("link", forceLink<SimNode, { source: string; target: string }>(simLinks)
      .id(n => n.slug).distance(90)
      // vazby mezi shluky táhnou jen slabě, jinak by shluky slezly přes sebe
      .strength(l => category.get((l.source as unknown as SimNode).slug) === category.get((l.target as unknown as SimNode).slug) ? 0.2 : 0.01))
    .force("charge", forceManyBody().strength(-200))
    .force("x", forceX<SimNode>(n => (CLUSTER_CENTERS[n.category] ?? FALLBACK_CENTER).x + dx).strength(0.3))
    .force("y", forceY<SimNode>(n => (CLUSTER_CENTERS[n.category] ?? FALLBACK_CENTER).y + dy).strength(0.3))
    .force("collide", forceCollide<SimNode>(labelCollideRadius))
    .force("apart", alpha => pushClustersApart(nodes, alpha))
}

// Rámečky shluků se nesmí překrývat: dva, které se potkají, se odtlačí kratší cestou.
function pushClustersApart(nodes: SimNode[], alpha: number) {
  const hulls = computeHulls(nodes)
  const push = (category: string, axis: "vx" | "vy", by: number) => {
    for (const n of nodes) if (n.category === category) n[axis] = (n[axis] ?? 0) + by
  }
  for (let i = 0; i < hulls.length; i++) for (let j = i + 1; j < hulls.length; j++) {
    const a = hulls[i], b = hulls[j]
    const cx = b.x + b.width / 2 - a.x - a.width / 2, cy = b.y + b.height / 2 - a.y - a.height / 2
    const ox = (a.width + b.width) / 2 + HULL_GAP - Math.abs(cx), oy = (a.height + b.height) / 2 + HULL_GAP - Math.abs(cy)
    if (ox <= 0 || oy <= 0) continue
    const k = 0.1 + 0.4 * alpha
    if (ox < oy) { const s = Math.sign(cx) || 1; push(a.category, "vx", -s * ox * k); push(b.category, "vx", s * ox * k) }
    else         { const s = Math.sign(cy) || 1; push(a.category, "vy", -s * oy * k); push(b.category, "vy", s * oy * k) }
  }
}

export function computeHulls(nodes: MapNode[]): MapHull[] {
  return [...new Set(nodes.map(n => n.category))].map(cat => {
    const ns = nodes.filter(n => n.category === cat)
    // rámeček obejme i popisky, ne jen kolečka
    const half = (n: MapNode) => Math.max(n.r, Math.max(...wrapTitle(n.title).map(l => l.length)) * LABEL_CHAR)
    const minX = Math.min(...ns.map(n => n.x - half(n))), maxX = Math.max(...ns.map(n => n.x + half(n)))
    const minY = Math.min(...ns.map(n => n.y - n.r))
    const maxY = Math.max(...ns.map(n => n.y + n.r + 6 + wrapTitle(n.title).length * LABEL_LINE))
    return {
      category: cat,
      x: minX - HULL_PADDING, y: minY - HULL_PADDING - 6,
      width: maxX - minX + 2 * HULL_PADDING, height: maxY - minY + 2 * HULL_PADDING,
    }
  })
}

export function computeLayout(
  articles: Pick<WikiArticle, "slug" | "title" | "category">[],
  links: WikiLink[],
): MapLayout {
  if (articles.length === 0) return { nodes: [], hulls: [], width: 1200, height: 800, dx: 0, dy: 0 }

  const degree = new Map<string, number>()
  for (const l of links) {
    degree.set(l.fromSlug, (degree.get(l.fromSlug) ?? 0) + 1)
    degree.set(l.toSlug,   (degree.get(l.toSlug)   ?? 0) + 1)
  }

  const nodes: SimNode[] = articles.map((a, i) => {
    const c = CLUSTER_CENTERS[a.category] ?? FALLBACK_CENTER
    return {
      slug: a.slug, title: a.title, category: a.category,
      // deterministický rozptyl výchozích pozic — simulace pak nesahá po náhodě
      x: c.x + 60 * Math.cos(i * 2.4), y: c.y + 60 * Math.sin(i * 2.4),
      r: Math.min(22, 9 + 2 * (degree.get(a.slug) ?? 0)),
    }
  })

  createSimulation(nodes, links).stop().tick(300)

  const hulls = computeHulls(nodes)

  const minHX = Math.min(...hulls.map(h => h.x)),           minHY = Math.min(...hulls.map(h => h.y))
  const maxHX = Math.max(...hulls.map(h => h.x + h.width)), maxHY = Math.max(...hulls.map(h => h.y + h.height))
  // posuň vše do kladných souřadnic s okrajem 20
  const dx = 20 - minHX, dy = 20 - minHY
  for (const n of nodes) { n.x += dx; n.y += dy }
  for (const h of hulls) { h.x += dx; h.y += dy }

  return { nodes, hulls, width: maxHX - minHX + 40, height: maxHY - minHY + 40, dx, dy }
}
