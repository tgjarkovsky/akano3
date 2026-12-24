"use client"

import React, { useCallback, useEffect, useState } from "react"
import { IconBook, IconBroadcast, IconDeviceTv, IconExternalLink, IconFlower, IconSchool, IconUser } from "@tabler/icons-react"
import { adminFetch } from "@/lib/admin-client"
import { SITUATIONS, zkusebnaPath } from "@/lib/zkusebna"
import type { TablerIcon } from "@/lib/types"
import { RUZE_ID, STUDENT_GROUPS, TEACHERS } from "./roles"
import { useSituation } from "./use-situation"

// Příprava → Zkušebna: vstup do rozhraní všech rolí nad odděleným zkušebním během.

export function ZkusebnaPanel() {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [error, setError] = useState("")
  const [student, setStudent] = useState(STUDENT_GROUPS[0].options[0].id)
  const [teacher, setTeacher] = useState(TEACHERS[0].id)
  const { busy, message, set } = useSituation()

  // Vstup se vyřídí hned při otevření sekce, role jsou pak obyčejné odkazy.
  const enter = useCallback(async () => {
    setState("loading")
    try {
      const res = await adminFetch("/api/zkusebna", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "enter" }),
      })
      if (res.ok) { setState("ready"); return }
      setError(res.status < 500 ? await res.text() : "Zkušebnu se nepodařilo připravit.")
    } catch {
      setError("Chyba sítě, Zkušebna se neotevřela.")
    }
    setState("error")
  }, [])
  useEffect(() => { enter() }, [enter])

  if (state === "loading") return <p style={muted}>Připravuju Zkušebnu…</p>
  if (state === "error") return (
    <div role="alert">
      <p style={{ ...muted, marginBottom: 12 }}>{error}</p>
      <button onClick={enter} style={button}>Zkusit znovu</button>
    </div>
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 900 }}>
      <p style={{ ...muted, margin: 0, maxWidth: 640 }}>
        Projdi si hru očima kterékoli role. Všechno funguje jako naostro, jen v odděleném zkušebním běhu: ostrých běhů, hráčů ani
        přihlášek se nic z toho nedotkne. Role sdílejí stejná data, takže body od učitele hned uvidíš i u studenta.
      </p>

      <section>
        <h2 style={heading}>Role</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 12 }}>
          <RoleCard Icon={IconUser} title="Student" id={student}>
            <select aria-label="Student" value={student} onChange={e => setStudent(e.target.value)} style={select}>
              {STUDENT_GROUPS.map(g => (
                <optgroup key={g.label} label={g.label}>{g.options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</optgroup>
              ))}
            </select>
          </RoleCard>
          <RoleCard Icon={IconSchool} title="Učitel" id={teacher}>
            <select aria-label="Učitel" value={teacher} onChange={e => setTeacher(e.target.value)} style={select}>
              {TEACHERS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </RoleCard>
          <RoleCard Icon={IconFlower} title="Růže" id={RUZE_ID} text="Student s tajným přístupem k bodům. Odkryje se pěti klepnutími na své jméno." />
          <RoleCard Icon={IconBroadcast} title="Velín" id="GM1" text="Řízení hry: body, alarmy, čišiki, hodiny." />
          <RoleCard Icon={IconBook} title="Knihovna" id="LIB1" text="Terminál s články podle stupně čišiki." />
          <RoleCard Icon={IconDeviceTv} title="Projekce" id="DSP1" text="Velká obrazovka se žebříčkem a alarmem." />
        </div>
      </section>

      <section>
        <h2 style={heading}>Situace</h2>
        <p style={{ ...muted, margin: "0 0 12px" }}>Změna se projeví ve všech otevřených rolích do dvou sekund. „Začátek hry“ a „Rozehraná hra“ přepíšou, co jsi ve Zkušebně naklikal(a).</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
          {SITUATIONS.map(s => (
            <button key={s.value} disabled={busy} onClick={() => set(s.value)} style={{ ...button, flexDirection: "column", alignItems: "flex-start", gap: 2, padding: "10px 14px", textAlign: "left", opacity: busy ? 0.6 : 1 }}>
              <span style={{ fontWeight: 700 }}>{s.label}</span>
              <span style={{ ...muted, fontSize: "0.8rem" }}>{s.hint}</span>
            </button>
          ))}
        </div>
        <p aria-live="polite" style={{ ...muted, minHeight: "1.4em", margin: "10px 0 0" }}>{message}</p>
      </section>
    </div>
  )
}

function RoleCard({ Icon, title, text, id, children }: { Icon: TablerIcon; title: string; text?: string; id: string; children?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 16px", backgroundColor: "var(--c-bg-card)", border: "1px solid var(--c-border)", borderRadius: 10 }}>
      <h3 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontSize: "1rem", fontWeight: 700, color: "var(--c-text)" }}>
        <Icon size={18} color="var(--c-teal)" /> {title}
      </h3>
      {text && <p style={{ ...muted, margin: 0 }}>{text}</p>}
      {children}
      <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
        <a href={zkusebnaPath(id)} style={{ ...button, flex: 1, backgroundColor: "var(--c-teal)", borderColor: "var(--c-teal)", color: "#fff", fontWeight: 600 }}>Otevřít</a>
        <a href={zkusebnaPath(id)} target="_blank" rel="noopener" style={button} title="Otevřít v novém okně" aria-label={`${title}: otevřít v novém okně`}><IconExternalLink size={16} /></a>
      </div>
    </div>
  )
}

const muted: React.CSSProperties = { color: "var(--c-text-muted)", fontSize: "0.88rem", lineHeight: 1.5 }
const heading: React.CSSProperties = { margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 700, color: "var(--c-text)" }
const button: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 40, padding: "0 14px", boxSizing: "border-box",
  backgroundColor: "var(--c-bg-section)", border: "1px solid var(--c-border-mid)", borderRadius: 6,
  color: "var(--c-text)", fontSize: "0.88rem", textDecoration: "none", cursor: "pointer",
}
const select: React.CSSProperties = {
  width: "100%", minHeight: 40, padding: "0 10px", backgroundColor: "var(--c-input)", color: "var(--c-text)",
  border: "1px solid var(--c-input-border)", borderRadius: 6, fontSize: "0.9rem",
}
