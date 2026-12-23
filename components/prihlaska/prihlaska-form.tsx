"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { openCount, KIND_LABELS, type Catalog, type Pref, type PrefKind } from "@/lib/prihlaska"
import { activeSteps, draftOf, emptyDraft, isStepId, restoreDraft, stepError, stepProblem, visibleEntries, visiblePrefs, type Draft, type StepId } from "./draft"
import { PrContext, type PrCtx } from "./parts"
import { Reader, type ReaderState } from "./reader"
import { Head, Intro, Person, Paths, Adults, Team, Characters, Elements, Sensitive, Summary } from "./steps"
import type { Prihlaska } from "@/lib/prihlaska"

// Přihláška na hru. Nová se rozpracovává v localStorage a po odeslání dostane
// hráč tajný odkaz; přes něj se vrátí k úpravám (stejný formulář s token).
// Krok drží adresa za #, takže funguje tlačítko Zpět.

const DRAFT_KEY = "akano-prihlaska"
const LOW: Partial<Record<PrefKind, number>> = { adult: 2, character: 8, unit: 2, circle: 2, specialization: 2, origin: 2 }
const TALLY: Partial<Record<StepId, PrefKind[]>> = { dospeli: ["adult"], postavy: ["character"], prvky: ["unit", "circle", "specialization"] }

export function PrihlaskaForm({ catalog, initial, token, editable = true }: {
  catalog: Catalog
  initial?: Prihlaska
  /** odkaz na úpravy; bez něj jde o novou přihlášku */
  token?: string
  /** false = formulář jen ke čtení (teď se nepoužívá, úpravy jsou otevřené) */
  editable?: boolean
}) {
  const [draft, setDraft] = useState<Draft>(() => (initial ? draftOf(initial) : emptyDraft()))
  const [wanted, setStep] = useState<StepId>("uvod")
  const [reader, setReader] = useState<ReaderState | null>(null)
  /** chybová hláška a pole, ke kterému patří (na to skočí fokus) */
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [saved, setSaved] = useState<string>("")
  const readOnly = !editable

  // Rozpracovaná nová přihláška z minula.
  useEffect(() => {
    if (token) return
    let restored: Draft | null = null
    try { restored = restoreDraft(localStorage.getItem(DRAFT_KEY)) } catch { /* bez úložiště */ }
    if (restored) setDraft(restored)
  }, [token])

  const [touched, setTouched] = useState(false)
  const update = useCallback((fn: (d: Draft) => Draft) => {
    setDraft(fn)
    setTouched(true)
    setError(null)
  }, [])

  // Koncept nové přihlášky se průběžně ukládá do prohlížeče.
  useEffect(() => {
    if (token || !touched) return
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); setSaved("Uloženo v tomto prohlížeči") } catch { /* soukromé okno */ }
  }, [draft, token, touched])

  const steps = activeSteps(draft)
  // Krok skrytý podle zvolených cest (třeba #tym bez týmu) ukáže volbu cest.
  const step = steps.some(s => s.id === wanted) ? wanted : "cesta"
  const index = steps.findIndex(s => s.id === step)
  // Návod k volbám (★ / klidně / ✕) patří do prvního kroku, kde se volí.
  const howTo = steps.find(s => s.id in TALLY)?.id === step

  // Krok podle adresy (#udaje …); neplatný nebo skrytý krok spadne na úvod.
  useEffect(() => {
    const sync = () => {
      const h = decodeURIComponent(window.location.hash.slice(1))
      setStep(isStepId(h) ? h : "uvod")
      setReader(null)
      setError(null)
      window.scrollTo(0, 0)
    }
    sync()
    window.addEventListener("hashchange", sync)
    return () => window.removeEventListener("hashchange", sync)
  }, [])

  // Na úzkém displeji lišta kroků ujede; aktuální krok drž na očích.
  // Po přechodu na jiný krok jde fokus na jeho nadpis, ať čtečka obrazovky
  // ohlásí nový obsah (jinak by zůstal na tlačítku Pokračovat dole).
  const firstStep = useRef(true)
  const baseTitle = useRef("")
  const stepLabel = steps[index]?.label
  useEffect(() => {
    document.querySelector(".pr-step[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" })
    if (!baseTitle.current) baseTitle.current = document.title
    document.title = stepLabel ? `${stepLabel} · ${baseTitle.current}` : baseTitle.current
    if (firstStep.current) { firstStep.current = false; return }
    document.querySelector<HTMLElement>(".pr-sheet h1")?.focus({ preventScroll: true })
  }, [step, stepLabel])

  // Chyba: pole se označí jako neplatné, propojí s hláškou a dostane fokus.
  useEffect(() => {
    if (!error?.field) return
    const el = document.querySelector<HTMLElement>(`.pr-sheet ${error.field}`)
    if (!el) return
    const target = el.closest<HTMLElement>("[role=radiogroup]") ?? el
    const before = target.getAttribute("aria-describedby")
    target.setAttribute("aria-invalid", "true")
    target.setAttribute("aria-describedby", [before, "pr-error"].filter(Boolean).join(" "))
    el.focus()
    el.scrollIntoView({ block: "center" })
    return () => {
      target.removeAttribute("aria-invalid")
      if (before) target.setAttribute("aria-describedby", before); else target.removeAttribute("aria-describedby")
    }
  }, [error])

  const goTo = useCallback((s: StepId) => {
    if (window.location.hash === `#${s}`) return
    window.location.hash = s
  }, [])

  const next = () => {
    const problem = stepProblem(step, draft)
    if (problem) { setError(problem); return }
    if (step === "souhrn") { submit(); return }
    goTo(steps[index + 1].id)
  }

  async function submit() {
    for (const s of steps) {
      const err = stepError(s.id, draft)
      if (err) { setError({ msg: `${s.label}: ${err}` }); return }
    }
    setSending(true)
    try {
      const res = await fetch(token ? `/api/prihlaska/${token}` : "/api/prihlaska", {
        method: token ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, prefs: visiblePrefs(catalog, draft) }),
      })
      if (!res.ok) {
        setError({ msg: res.status >= 500 ? "Přihlášku se nepodařilo uložit. Zkus to za chvíli znovu, nic se neztratilo." : await res.text() || "Přihlášku se nepodařilo odeslat." })
        return
      }
      if (token) { setSent(token); return }
      const { token: t } = await res.json() as { token: string }
      try { localStorage.removeItem(DRAFT_KEY) } catch { /* nic */ }
      setSent(t)
    } catch {
      setError({ msg: "Chyba sítě. Zkus to znovu, nic se neztratilo." })
    } finally {
      setSending(false)
    }
  }

  const setPref = useCallback((kind: PrefKind, id: string, v: Pref) => {
    update(d => {
      const forKind = { ...d.prefs[kind] }
      if (v === "ok") delete forKind[id]; else forKind[id] = v
      return { ...d, prefs: { ...d.prefs, [kind]: forKind } }
    })
  }, [update])

  // Otevřený medailonek má vlastní záznam v historii: tlačítko Zpět (i gesto na
  // telefonu) ho zavře, místo aby přeskočilo na předchozí krok.
  const openReader = useCallback((kind: PrefKind, id: string, list?: string[]) => {
    if (!window.history.state?.reader) window.history.pushState({ ...window.history.state, reader: true }, "")
    setReader(r => ({ kind, id, list: list ?? (r?.kind === kind ? r.list : visibleEntries(catalog, kind, draft.genderPref).map(e => e.id)) }))
  }, [catalog, draft.genderPref])

  // Křížek, Esc i klik vedle zavírají přes historii, ať v ní nezůstane mrtvý záznam.
  const closeReader = useCallback(() => {
    if (window.history.state?.reader) window.history.back(); else setReader(null)
  }, [])

  useEffect(() => {
    const onPop = () => { if (!window.history.state?.reader) setReader(null) }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  const ctx = useMemo<PrCtx>(() => ({ catalog, prefs: draft.prefs, genderPref: draft.genderPref, setPref, openReader, readOnly }), [catalog, draft.prefs, draft.genderPref, setPref, openReader, readOnly])

  if (sent) return <Done token={sent} edited={!!token} name={(draft.nickname || draft.firstName).trim()} />

  // Počty se neukazují; lišta promluví, jen když hráč vyřadil skoro všechno.
  const tally = (TALLY[step] ?? []).flatMap(k => {
    const c = openCount(draft.prefs, k, visibleEntries(catalog, k, draft.genderPref).map(e => e.id))
    if (c.open >= (LOW[k] ?? 0) || c.open >= c.total) return []
    return [<span key={k} className="pr-tally-low">{KIND_LABELS[k]}: otevřeno jen {c.open}, nech jich víc</span>]
  })

  return (
    <PrContext.Provider value={ctx}>
      <div className="pr">
        <header className="pr-top">
          <div className="pr-top-in">
            <div className="pr-top-row">
              <span className="pr-brand"><img src="/akano3-kruh.png" alt="" width={40} height={42} /><span><b>Akano3</b> · {token ? "Úprava přihlášky" : "Přihláška na hru 2027"}</span></span>
              <span className="pr-saved" aria-live="polite">{readOnly ? "Jen pro čtení" : saved}</span>
            </div>
            <nav className="pr-steps" aria-label="Kroky přihlášky">
              {steps.map((s, i) => {
                // Projitý krok je hotový jen s vyplněnými povinnými poli; jinak ukáže vykřičník.
                const missing = i < index ? stepError(s.id, draft) : null
                const cls = i < index ? (missing ? " pr-step-warn" : " pr-step-done") : ""
                return (
                  <button key={s.id} type="button" className={`pr-step${cls}`}
                    aria-current={s.id === step ? "step" : undefined} onClick={() => goTo(s.id)}
                    title={missing ?? undefined} aria-label={missing ? `${s.label}: ${missing}` : undefined}>
                    <span className="pr-step-n" aria-hidden="true">{i < index ? (missing ? "!" : "✓") : i + 1}</span>{s.label}
                    {i < index && !missing && <span className="sr-only">, hotovo</span>}
                  </button>
                )
              })}
            </nav>
          </div>
        </header>

        <div className="pr-desk">
          <main className="pr-sheet">
            {step === "uvod" && <Intro />}
            {step === "udaje" && <Person draft={draft} update={update} />}
            {step === "cesta" && <Paths draft={draft} update={update} />}
            {step === "dospeli" && <Adults draft={draft} update={update} howTo={howTo} />}
            {step === "tym" && <Team draft={draft} update={update} />}
            {step === "postavy" && <Characters howTo={howTo} />}
            {step === "prvky" && <Elements howTo={howTo} />}
            {step === "citliva" && <Sensitive draft={draft} update={update} goTo={goTo} />}
            {step === "souhrn" && <Summary draft={draft} update={update} goTo={goTo} isNew={!token} />}
          </main>
          {reader && <>
            <div className="pr-scrim" onClick={closeReader} />
            <Reader state={reader} onClose={closeReader} teamStep={step === "tym"}
              onMove={(id, kind, list) => setReader(r => r && ({ kind: kind ?? r.kind, id, list: list ?? r.list }))} />
          </>}
        </div>

        <footer className="pr-bar">
          <div className="pr-bar-in">
            {/* Chyba je v liště vedle tlačítka, které ji vyvolalo: vidět je i při zvětšení. */}
            <div className="pr-tally">
              {error
                ? <div className="pr-warn" id="pr-error" role="alert"><span className="pr-warn-tag">Chybí</span><span>{error.msg}</span></div>
                : step === "uvod" ? "Vyplnění zabere zhruba 20 minut." : tally}
            </div>
            <div className="pr-btns">
              <button type="button" className="pr-btn" disabled={index <= 0} onClick={() => goTo(steps[index - 1].id)}>Zpět</button>
              {step === "souhrn"
                ? <button type="button" className="pr-btn pr-btn-accent" disabled={sending || readOnly} onClick={next}>
                    {sending ? "Odesílám…" : token ? "Uložit změny" : "Odeslat přihlášku"}
                  </button>
                : <button type="button" className="pr-btn pr-btn-primary" onClick={next}>{index === 0 ? "Začít" : "Pokračovat"}</button>}
            </div>
          </div>
        </footer>
      </div>
    </PrContext.Provider>
  )
}

function Done({ token, edited, name }: { token: string; edited: boolean; name: string }) {
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}/prihlaska/${token}`
  const copy = () => navigator.clipboard?.writeText(link).then(() => setCopied(true), () => setCopied(false))
  return (
    <div className="pr">
      <div className="pr-desk">
        <main className="pr-sheet" style={{ maxWidth: 720 }}>
          <Head title={edited ? "Změny jsou uložené" : "Přihláška je u nás"}
            lead={edited ? "Díky, přihlášku jsme aktualizovali." : `Díky${name ? `, ${name}` : ""}. Přihláška platí.`} />
          <p className="pr-label" style={{ marginTop: 22 }}>Tvůj odkaz pro úpravy</p>
          <div className="pr-linkbox">
            <code>{link}</code>
            <button type="button" className="pr-btn" onClick={copy}>{copied ? "Zkopírováno" : "Kopírovat"}</button>
          </div>
          <p className="pr-hint">Odkaz ti chodí i e-mailem. Nikomu ho neposílej, kdo ho má, může přihlášku měnit.</p>
          <p style={{ marginTop: 22 }}><a className="pr-btn" href={`/prihlaska/${token}`}>Otevřít přihlášku</a></p>
        </main>
      </div>
    </div>
  )
}
