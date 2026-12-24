"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { computeHulls, createSimulation, wrapTitle, type MapLayout, type SimNode } from "@/lib/wiki-map-layout"
import type { WikiLink } from "@/lib/types"
import type { Simulation } from "d3-force"

// Popisky mají 16 jednotek, takže od tohohle měřítka mají na obrazovce aspoň 12 px.
const READABLE = 0.75

interface Props {
  layout: MapLayout
  links: WikiLink[]
  selectedSlug: string | null
  onSelect: (slug: string) => void
  matchedSlugs: Set<string>
  queryActive: boolean
}

export function WikiMap({ layout, links, selectedSlug, onSelect, matchedSlugs, queryActive }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [view, setView] = useState({ tx: 0, ty: 0, scale: READABLE })   // tx, ty v px
  const [nodes, setNodes] = useState<SimNode[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const pan = useRef<{ px: number; py: number; tx: number; ty: number } | null>(null)
  const nodeDrag = useRef<{ slug: string; startX: number; startY: number; moved: boolean } | null>(null)
  const simRef = useRef<Simulation<SimNode, undefined> | null>(null)

  // Živá simulace: startuje z usazeného layoutu, tahání uzlu ji rozehřeje.
  useEffect(() => {
    const simNodes: SimNode[] = layout.nodes.map(n => ({ ...n }))
    const sim = createSimulation(simNodes, links, layout.dx, layout.dy)
      .alpha(0).alphaDecay(0.03)
      .on("tick", () => setNodes([...simNodes]))
      .stop()
    simRef.current = sim
    setNodes(simNodes)
    // krátké dosednutí při otevření, ať je vidět, že mapa žije
    sim.alpha(0.15).restart()
    return () => { sim.stop() }
  }, [layout, links])

  const pos = useMemo(() => new Map(nodes.map(n => [n.slug, n])), [nodes])
  const hulls = useMemo(() => (nodes.length ? computeHulls(nodes) : []), [nodes])

  // Celá mapa, pokud se vejde čitelně. Jinak v čitelném měřítku kolem vybraného článku.
  const posRef = useRef(pos)
  posRef.current = pos
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const place = () => {
      const { width, height } = svg.getBoundingClientRect()
      const scale = Math.min(1.2, Math.max(READABLE, Math.min(width / layout.width, height / layout.height)))
      const sel = selectedSlug ? posRef.current.get(selectedSlug) : null
      // okraj mapy se nemá odlepit od okraje rámu
      const axis = (box: number, size: number, focus: number) =>
        size * scale <= box ? (box - size * scale) / 2 : Math.min(0, Math.max(box - size * scale, box / 2 - focus * scale))
      setView({ scale, tx: axis(width, layout.width, sel?.x ?? layout.width / 2), ty: axis(height, layout.height, sel?.y ?? layout.height / 2) })
    }
    const observer = new ResizeObserver(place)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [layout, selectedSlug])

  // z px prohlížeče do px v rámu mapy
  function toFrame(clientX: number, clientY: number) {
    const rect = svgRef.current!.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top }
  }
  // z px prohlížeče do souřadnic světa (pod pan/zoom transformací)
  function toWorld(clientX: number, clientY: number) {
    const p = toFrame(clientX, clientY)
    return { x: (p.x - view.tx) / view.scale, y: (p.y - view.ty) / view.scale }
  }

  // wheel zoom ručním listenerem — Reactí onWheel je pasivní a preventDefault nefunguje
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      const p = toFrame(e.clientX, e.clientY)
      setView(v => {
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15
        const scale = Math.min(4, Math.max(0.4, v.scale * factor))
        const k = scale / v.scale
        // bod pod kurzorem zůstane pod kurzorem
        return { scale, tx: p.x - k * (p.x - v.tx), ty: p.y - k * (p.y - v.ty) }
      })
    }
    svg.addEventListener("wheel", onWheel, { passive: false })
    return () => svg.removeEventListener("wheel", onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function startNodeDrag(slug: string, e: React.PointerEvent) {
    e.stopPropagation()
    nodeDrag.current = { slug, startX: e.clientX, startY: e.clientY, moved: false }
    svgRef.current?.setPointerCapture(e.pointerId)
    const sim = simRef.current
    if (sim) sim.alphaTarget(0.25).restart()
  }

  function onPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    const p = toFrame(e.clientX, e.clientY)
    pan.current = { px: p.x, py: p.y, tx: view.tx, ty: view.ty }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const drag = nodeDrag.current
    if (drag) {
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 4) return
      const w = toWorld(e.clientX, e.clientY)
      const n = pos.get(drag.slug)
      if (n) { n.fx = w.x; n.fy = w.y; drag.moved = true }
      return
    }
    const d = pan.current
    if (!d) return
    const p = toFrame(e.clientX, e.clientY)
    setView(v => ({ ...v, tx: d.tx + (p.x - d.px), ty: d.ty + (p.y - d.py) }))
  }

  function onPointerUp() {
    const drag = nodeDrag.current
    if (drag) {
      const n = pos.get(drag.slug)
      if (n) { n.fx = null; n.fy = null }
      simRef.current?.alphaTarget(0)
      if (!drag.moved) onSelect(drag.slug)
      nodeDrag.current = null
    }
    pan.current = null
  }

  const touches = (l: WikiLink, slug: string | null) =>
    slug !== null && (l.fromSlug === slug || l.toSlug === slug)

  return (
    <div className="hra-map">
      <svg
        ref={svgRef}
        aria-label="Mapa článků. Seznam pro čtečky a klávesnici je v Rejstříku."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <g transform={`translate(${view.tx},${view.ty}) scale(${view.scale})`}>
          {/* Obálky shluků — žijí s uzly */}
          {hulls.map(h => <rect key={h.category} className="hra-map-hull" x={h.x} y={h.y} width={h.width} height={h.height} />)}

          {/* Hrany */}
          {links.map((l, i) => {
            const a = pos.get(l.fromSlug), b = pos.get(l.toSlug)
            if (!a || !b) return null
            const active = touches(l, selectedSlug) || touches(l, hovered)
            return (
              <line key={i} className="hra-map-link" data-active={active || undefined} data-locked={l.locked || undefined}
                x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
            )
          })}

          {/* Uzly */}
          {nodes.map(n => {
            const isHovered = n.slug === hovered
            return (
              <g
                key={n.slug}
                className="hra-map-node"
                data-off={(queryActive && !matchedSlugs.has(n.slug)) || undefined}
                data-selected={n.slug === selectedSlug || undefined}
                onPointerDown={e => startNodeDrag(n.slug, e)}
                onMouseEnter={() => setHovered(n.slug)}
                onMouseLeave={() => setHovered(h => (h === n.slug ? null : h))}
              >
                <circle cx={n.x} cy={n.y} r={isHovered ? n.r * 1.2 : n.r} />
                <text x={n.x} y={n.y + n.r + 17} textAnchor="middle">
                  {wrapTitle(n.title).map((line, li) => (
                    <tspan key={li} x={n.x} dy={li === 0 ? 0 : 17}>{line}</tspan>
                  ))}
                </text>
              </g>
            )
          })}

          {/* Názvy shluků navrch, ať je nepřekryjí hrany */}
          {hulls.map(h => <text key={h.category} className="hra-map-name" x={h.x + 10} y={h.y + 6}>{h.category}</text>)}
        </g>
      </svg>
    </div>
  )
}
