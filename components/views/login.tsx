"use client"

import React, { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { IconUser, IconCircleX, IconPlayerPause, IconDeviceDesktopOff, IconDeviceDesktop } from "@tabler/icons-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { NO_ACTIVE_RUN } from "@/lib/run-status"
import { TERMINAL_KINDS, TERMINAL_LABEL_MAX, type TerminalKind } from "@/lib/game-access"
import { getOrganizer } from "@/lib/admin-client"

// Přihlášení do hry. Kód ověřuje server (/api/hra/login): jen na povoleném
// zařízení a jen když běží běh. Zařízení povoluje organizátor heslem Přípravy.

type Terminal = { enrolled: false } | { enrolled: true; label: string; kind: TerminalKind }

/** Je tohle zařízení povolené? null = ještě nevíme, "error" = server neodpověděl. */
function useTerminal(): [Terminal | null | "error", () => void] {
  const [t, setT] = useState<Terminal | null | "error">(null)
  const load = useCallback(() => {
    fetch("/api/hra/terminal", { cache: "no-store" })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((d: Terminal) => setT(d))
      .catch(() => setT("error"))
  }, [])
  useEffect(load, [load])
  return [t, load]
}

/** Hraje se? null = ještě nevíme. Přihlášení stejně hlídá server. */
function usePlaying(enabled: boolean): boolean | null {
  const [playing, setPlaying] = useState<boolean | null>(null)
  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const check = () => fetch("/api/runs")
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((runs: { is_active: boolean }[]) => { if (!cancelled) setPlaying(runs.some(r => r.is_active)) })
      .catch(() => { if (!cancelled) setPlaying(p => p ?? true) })
    check()
    // Až organizátoři spustí běh, otevře se přihlášení samo.
    const t = setInterval(check, 10000)
    return () => { cancelled = true; clearInterval(t) }
  }, [enabled])
  return playing
}

const muted: React.CSSProperties = { color: "var(--c-text-muted)", fontSize: "0.85rem", lineHeight: 1.5, margin: 0 }
const errorStyle: React.CSSProperties = { marginBottom: 16, color: "#E0897D" }

export function LoginScreen() {
  const [terminal, reloadTerminal] = useTerminal()
  const enrolled = terminal !== null && terminal !== "error" && terminal.enrolled
  const playing = usePlaying(enrolled)

  return (
    <div className="dark" style={{
      minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
      backgroundColor:"#3A0808",   // DS flat oxblood night ground — bold poster, no pastel
      padding:24,
    }}>
      <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none" }}>
        {[10,25,75,90].map(pct => (
          <div key={pct} style={{
            position:"absolute", top:0, bottom:0, left:`${pct}%`,
            width:1, background:"linear-gradient(to bottom, transparent, rgba(244,236,223,0.06), transparent)",
          }} />
        ))}
      </div>

      <div style={{ width:"100%", maxWidth:400, position:"relative", zIndex:1 }}>
        <div style={{ display:"flex", justifyContent:"center", marginBottom:20 }}>
          <Image
            src="/logo.png" alt="AKANO"
            width={520} height={640}
            style={{ objectFit:"contain", width:"auto", height:96, userSelect:"none" }}
            priority
          />
        </div>

        <div style={{
          backgroundColor:"var(--c-bg-card)",
          border:"2px solid var(--c-border-mid)", borderRadius:"var(--radius)",
          padding:32, boxShadow:"var(--shadow-print-lg)",
        }}>
          {terminal === null || (enrolled && playing === null) ? (
            <p style={{ ...muted, textAlign:"center" }}>Načítám…</p>
          ) : terminal === "error" ? (
            <p role="alert" style={{ ...muted, textAlign:"center" }}>Server neodpovídá. Zkus stránku obnovit.</p>
          ) : !terminal.enrolled ? (
            <EnrollTerminal onDone={reloadTerminal} />
          ) : !playing ? (
            <NotPlaying />
          ) : (
            <CodeForm terminalLabel={terminal.label} />
          )}
        </div>
      </div>
    </div>
  )
}

function NotPlaying() {
  return (
    <div role="status" style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12, textAlign:"center" }}>
      <IconPlayerPause size={36} color="var(--c-text-muted)" aria-hidden />
      <h2 className="ds-label" style={{ color:"var(--c-text)", fontSize:"1.15rem", margin:0 }}>{NO_ACTIVE_RUN}</h2>
      <p style={muted}>Přihlášení kódem postavy se otevře, až organizátoři spustí běh.</p>
      <Separator style={{ margin:"8px 0" }} />
      <p style={{ color:"rgba(244,236,223,0.6)", fontSize:"0.8rem", margin:0 }}>Chceš hrát na dalším běhu?</p>
      <a href="/prihlaska" className={buttonVariants()} style={{ width:"100%" }}>Přihláška na hru</a>
    </div>
  )
}

function CodeForm({ terminalLabel }: { terminalLabel: string }) {
  const router = useRouter()
  const [code,    setCode]    = useState("")
  const [error,   setError]   = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || loading) return
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/hra/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      if (res.ok) {
        const { characterId } = await res.json() as { characterId: string }
        router.push(`/character/${characterId}`)
        return
      }
      // Běh mezitím skončil, nebo zařízení zrušili: obnovit, ať se ukáže správný stav.
      if (res.status === 409 || res.status === 403) { window.location.reload(); return }
      setError(res.status === 500 ? "Server neodpovídá. Zkus to znovu." : await res.text())
    } catch {
      setError("Chyba sítě. Zkus to znovu.")
    }
    setLoading(false)
  }

  return (<>
    <h2 className="ds-label" style={{ color:"var(--c-text)", fontSize:"1.15rem", marginBottom:6, textAlign:"center" }}>
      Přihlášení
    </h2>
    <p style={{ color:"var(--c-text-muted)", fontSize:"0.8rem", textAlign:"center", marginBottom:24 }}>
      Zadej svůj kód postavy
    </p>

    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom:16 }}>
        <Label htmlFor="code" className="ds-label" style={{ color:"var(--c-accent)", fontSize:"0.75rem" }}>
          Kód postavy
        </Label>
        <Input
          id="code"
          value={code}
          onChange={e => { setCode(e.target.value); setError("") }}
          placeholder="např. SOVA-47"
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
          style={{
            marginTop:6,
            letterSpacing:"0.1em",
            fontFamily:"var(--font-mono)",
            fontSize:"1rem",
            color:"var(--c-text)",
          }}
        />
      </div>

      {error && (
        <Alert id="code-error" variant="destructive" style={errorStyle}>
          <IconCircleX size={14} />
          <AlertDescription style={{ color:"#E0897D" }}>{error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={loading || !code.trim()} style={{ width:"100%" }}>
        {loading ? "Ověřuji…" : "Vstoupit"}
      </Button>
    </form>

    <Separator style={{ margin:"20px 0" }} />

    <p style={{ color:"rgba(244,236,223,0.6)", fontSize:"0.72rem", textAlign:"center", margin:0 }}>
      <IconUser size={11} style={{ display:"inline", marginRight:4 }} />
      Kód ti dá organizátor
    </p>
    <p style={{ color:"rgba(244,236,223,0.45)", fontSize:"0.68rem", textAlign:"center", margin:"8px 0 0" }}>
      <IconDeviceDesktop size={11} style={{ display:"inline", marginRight:4 }} />
      Zařízení: {terminalLabel}
    </p>
  </>)
}

/** Zařízení ještě není povolené: organizátor ho povolí heslem Přípravy. */
function EnrollTerminal({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("")
  const [label,    setLabel]    = useState("")
  const [kind,     setKind]     = useState<TerminalKind>("hraci")
  const [error,    setError]    = useState("")
  const [saving,   setSaving]   = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/hra/terminal", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": encodeURIComponent(password) },
        body: JSON.stringify({ label, kind, by: getOrganizer() }),
      })
      if (res.ok) { setPassword(""); onDone(); return }
      setError(res.status === 401 ? "Špatné heslo Přípravy." : res.status === 500 ? "Server neodpovídá. Zkus to znovu." : await res.text())
    } catch {
      setError("Chyba sítě. Zkus to znovu.")
    }
    setSaving(false)
  }

  return (<>
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10, textAlign:"center", marginBottom:20 }}>
      <IconDeviceDesktopOff size={36} color="var(--c-text-muted)" aria-hidden />
      <h2 className="ds-label" style={{ color:"var(--c-text)", fontSize:"1.15rem", margin:0 }}>Zařízení není povolené</h2>
      <p style={muted}>Do hry se přihlásíš jen na terminálech, které připravili organizátoři.</p>
    </div>

    <Separator style={{ margin:"0 0 20px" }} />

    <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <p className="ds-overline" style={{ color:"rgba(244,236,223,0.6)", fontSize:"0.62rem", margin:0 }}>Jen pro organizátory</p>
      <div>
        <Label htmlFor="t-label" style={{ color:"var(--c-text)", fontSize:"0.8rem" }}>Název zařízení</Label>
        <Input id="t-label" value={label} maxLength={TERMINAL_LABEL_MAX} onChange={e => setLabel(e.target.value)}
          placeholder="např. Jídelna 1" autoComplete="off" style={{ marginTop:6, color:"var(--c-text)" }} />
      </div>
      <fieldset style={{ border:0, padding:0, margin:0, display:"flex", flexDirection:"column", gap:8 }}>
        <legend style={{ color:"var(--c-text)", fontSize:"0.8rem", marginBottom:6 }}>Kdo se tu smí přihlásit</legend>
        {TERMINAL_KINDS.map(k => (
          <label key={k.value} style={{ display:"flex", gap:8, alignItems:"flex-start", cursor:"pointer", color:"var(--c-text)", fontSize:"0.85rem" }}>
            <input type="radio" name="t-kind" value={k.value} checked={kind === k.value} onChange={() => setKind(k.value)} style={{ marginTop:3 }} />
            <span><b>{k.label}</b><br /><span style={{ color:"var(--c-text-muted)", fontSize:"0.78rem" }}>{k.hint}</span></span>
          </label>
        ))}
      </fieldset>
      <div>
        <Label htmlFor="t-pass" style={{ color:"var(--c-text)", fontSize:"0.8rem" }}>Heslo Přípravy</Label>
        <Input id="t-pass" type="password" value={password} onChange={e => setPassword(e.target.value)}
          autoComplete="current-password" style={{ marginTop:6, color:"var(--c-text)" }} />
      </div>
      {error && (
        <Alert variant="destructive" role="alert" style={{ ...errorStyle, marginBottom:0 }}>
          <IconCircleX size={14} />
          <AlertDescription style={{ color:"#E0897D" }}>{error}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={saving || !password || !label.trim()} style={{ width:"100%" }}>
        {saving ? "Povoluji…" : "Povolit zařízení"}
      </Button>
    </form>
  </>)
}
