"use client"

import React, { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

/** Vzhled: .hra-gate v app/hra.css, stejně jako přihláška. */
export function LoginScreen() {
  const [terminal, reloadTerminal] = useTerminal()
  const enrolled = terminal !== null && terminal !== "error" && terminal.enrolled
  const playing = usePlaying(enrolled)

  return (
    <div className="hra hra-desk hra-gate" data-role="student">
      <div className="hra-gate-in">
        <span className="hra-brand hra-on-desk">
          {/* eslint-disable-next-line @next/next/no-img-element -- malé logo jako v přihlášce */}
          <img src="/akano3-kruh.png" alt="" width={40} height={42} />
          <span>Akano3 · <i>Vstup do hry</i></span>
        </span>
        <main className="hra-sheet">
          {terminal === null || (enrolled && playing === null) ? (
            <p role="status">Načítám…</p>
          ) : terminal === "error" ? (
            <p role="alert" className="hra-error">Server neodpovídá. Zkus stránku obnovit.</p>
          ) : !terminal.enrolled ? (
            <EnrollTerminal onDone={reloadTerminal} />
          ) : !playing ? (
            <NotPlaying />
          ) : (
            <CodeForm terminalLabel={terminal.label} />
          )}
        </main>
      </div>
    </div>
  )
}

function NotPlaying() {
  return (<>
    <div role="status">
      <h1>{NO_ACTIVE_RUN}</h1>
      <p>Přihlášení kódem postavy se otevře, až organizátoři spustí běh.</p>
    </div>
    <div className="hra-section">
      <p>Chceš hrát na dalším běhu?</p>
      <a href="/prihlaska" data-slot="button" className={buttonVariants()}>Přihláška na hru</a>
    </div>
  </>)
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
    <h1>Přihlášení</h1>
    <form onSubmit={handleSubmit}>
      <div className="hra-field">
        <Label htmlFor="code">Kód postavy</Label>
        <Input
          id="code"
          className="hra-code"
          value={code}
          onChange={e => { setCode(e.target.value); setError("") }}
          placeholder="např. SOVA-47"
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : "code-hint"}
        />
        <p id="code-hint" className="hra-small">Kód ti dá organizátor.</p>
      </div>
      {error && <p id="code-error" role="alert" className="hra-error">{error}</p>}
      <Button type="submit" disabled={loading || !code.trim()}>{loading ? "Ověřuji…" : "Vstoupit"}</Button>
    </form>
    <p className="hra-section hra-small">Zařízení: {terminalLabel}</p>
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
    <div>
      <h1>Zařízení není povolené</h1>
      <p>Do hry se přihlásíš jen na terminálech, které připravili organizátoři.</p>
    </div>
    <form onSubmit={submit} className="hra-section">
      <h2>Jen pro organizátory</h2>
      <div className="hra-field">
        <Label htmlFor="t-label">Název zařízení</Label>
        <Input id="t-label" value={label} maxLength={TERMINAL_LABEL_MAX} onChange={e => setLabel(e.target.value)}
          placeholder="např. Jídelna 1" autoComplete="off" />
      </div>
      <fieldset>
        <legend>Typ zařízení</legend>
        {TERMINAL_KINDS.map(k => (
          <label key={k.value} className="hra-choice">
            <input type="radio" name="t-kind" value={k.value} checked={kind === k.value} onChange={() => setKind(k.value)} />
            {k.label}
          </label>
        ))}
      </fieldset>
      <div className="hra-field">
        <Label htmlFor="t-pass">Heslo Přípravy</Label>
        <Input id="t-pass" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
      </div>
      {error && <p role="alert" className="hra-error">{error}</p>}
      <Button type="submit" disabled={saving || !password || !label.trim()}>{saving ? "Povoluji…" : "Povolit zařízení"}</Button>
    </form>
  </>)
}
