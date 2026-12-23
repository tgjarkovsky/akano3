"use client"

import React, { useEffect, useRef, useState } from "react"
import { IconArrowLeft, IconChevronUp, IconExternalLink, IconFlask } from "@tabler/icons-react"
import { SITUATIONS, zkusebnaPath, type Situation } from "@/lib/zkusebna"
import { ROLE_GROUPS } from "./roles"
import { useSituation } from "./use-situation"

// Proužek nad hrou ve Zkušebně: přepínání rolí a situací. Svou výšku dává do
// --zkusebna-h, podle které se posune obrazovka projekce a hlavička studenta.

const HIDDEN_KEY = "akano_zkusebna_hidden"
const INK = "#141210", OCHRE = "#DDB57E"

export function ZkusebnaBar({ characterId }: { characterId: string }) {
  const [hidden, setHidden] = useState(false)
  const { busy, message, set } = useSituation()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => { try { setHidden(sessionStorage.getItem(HIDDEN_KEY) === "1") } catch { /* bez úložiště zůstane vidět */ } }, [])
  const toggle = (v: boolean) => {
    setHidden(v)
    try { sessionStorage.setItem(HIDDEN_KEY, v ? "1" : "0") } catch { /* jen se nezapamatuje */ }
  }

  useEffect(() => {
    const root = document.documentElement
    const el = ref.current
    if (hidden || !el) { root.style.setProperty("--zkusebna-h", "0px"); return }
    const apply = () => root.style.setProperty("--zkusebna-h", `${el.offsetHeight}px`)
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(el)
    return () => { observer.disconnect(); root.style.removeProperty("--zkusebna-h") }
  }, [hidden])

  if (hidden) {
    return (
      <button onClick={() => toggle(false)} title="Ukázat proužek Zkušebny" aria-label="Ukázat proužek Zkušebny"
        style={{ ...control, position: "fixed", left: 12, bottom: 12, zIndex: 10000 }}>
        <IconFlask size={16} />
      </button>
    )
  }

  return (
    <div ref={ref} role="region" aria-label="Zkušebna" className="zk-bar" style={{
      position: "sticky", top: 0, zIndex: 10000, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8,
      padding: "6px 12px", backgroundColor: INK, color: OCHRE, borderBottom: `2px solid ${OCHRE}`, fontSize: "0.82rem",
    }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700 }}><IconFlask size={16} /> <span className="zk-label">Zkušebna</span></span>
      {/* Přechod s načtením stránky: každá role začíná čistě, jako po přihlášení. */}
      <select aria-label="Role" value={characterId} style={control}
        onChange={e => { try { sessionStorage.removeItem("ruze-hidden") } catch { /* nic */ } window.location.assign(zkusebnaPath(e.target.value)) }}>
        {ROLE_GROUPS.map(g => (
          <optgroup key={g.label} label={g.label}>
            {g.options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
          </optgroup>
        ))}
      </select>
      <select aria-label="Nastavit situaci" value="" disabled={busy} style={control} onChange={e => set(e.target.value as Situation)}>
        <option value="" disabled>Nastavit situaci…</option>
        {SITUATIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      <span aria-live="polite">{message}</span>
      <span style={{ display: "flex", flexWrap: "wrap", gap: 8, marginLeft: "auto" }}>
        <a href={zkusebnaPath(characterId)} target="_blank" rel="noopener" title="Otevřít v dalším okně" aria-label="Další okno" style={control}><IconExternalLink size={14} /> <span className="zk-label">Další okno</span></a>
        <a href="/priprava" title="Zpět do Přípravy" aria-label="Příprava" style={control}><IconArrowLeft size={14} /> <span className="zk-label">Příprava</span></a>
        <button onClick={() => toggle(true)} title="Skrýt proužek" aria-label="Skrýt" style={control}><IconChevronUp size={14} /> <span className="zk-label">Skrýt</span></button>
      </span>
    </div>
  )
}

const control: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 5, minHeight: 34, padding: "0 10px", boxSizing: "border-box",
  backgroundColor: INK, color: OCHRE, border: `1px solid ${OCHRE}`, borderRadius: 4,
  fontSize: "0.82rem", textDecoration: "none", cursor: "pointer",
}
