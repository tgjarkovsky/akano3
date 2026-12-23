"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { TooltipProvider } from "@/components/ui/tooltip"
import { GameProvider, useGame } from "@/lib/game-context"
import { GMDashboard } from "@/components/views/gm-dashboard"
import { TeacherDashboard } from "@/components/views/teacher-dashboard"
import { RuzeDashboard } from "@/components/views/ruze-dashboard"
import { StudentDashboard } from "@/components/views/student-dashboard"
import { DisplayScreen } from "@/components/views/display-screen"
import { LibraryView } from "@/components/views/library-view"
import { AlarmBannerStrip } from "@/components/shared/alarm-banner"
import { ToastContainer } from "@/components/shared/toast"
import { TopBar } from "@/components/shared/top-bar"
import { ThemeProvider } from "@/lib/theme-context"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { CLIENT_IDLE_LOGOUT_MS, logsOutWhenIdle } from "@/lib/game-access"
import { inZkusebna } from "@/lib/zkusebna"

function CharacterRouter() {
  const { currentUser, noActiveRun, logout } = useGame()
  const router = useRouter()

  // Hraní skončilo (žádný aktivní běh): odhlásit, úvodní obrazovka ukáže „nehraje se“.
  useEffect(() => { if (noActiveRun) logout() }, [noActiveRun, logout])

  // Sdílené terminály: student nebo Růže, na které nikdo nesáhne, se sami odhlásí,
  // aby další hráč u terminálu nehrál za předchozího.
  // Ve Zkušebně ne, tam se rozhraní prohlíží v klidu.
  const idleRole = currentUser && !inZkusebna() ? logsOutWhenIdle(currentUser.role) : false
  useEffect(() => {
    if (!idleRole) return
    let timer = setTimeout(logout, CLIENT_IDLE_LOGOUT_MS)
    const reset = () => { clearTimeout(timer); timer = setTimeout(logout, CLIENT_IDLE_LOGOUT_MS) }
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const
    events.forEach(e => window.addEventListener(e, reset, { passive: true, capture: true }))
    return () => {
      clearTimeout(timer)
      events.forEach(e => window.removeEventListener(e, reset, { capture: true }))
    }
  }, [idleRole, logout])

  useEffect(() => {
    if (currentUser === null) {
      sessionStorage.removeItem("ruze-hidden")
      router.replace(inZkusebna() ? "/priprava" : "/")
    }
  }, [currentUser, router])

  // Růže panic-hide: defaults ON each login (plain student profile), the chip
  // reveals her special access. sessionStorage so a refresh keeps her choice
  // but a fresh login starts back in cover.
  const [ruzeHidden, setRuzeHidden] = useState(true)
  useEffect(() => {
    setRuzeHidden(sessionStorage.getItem("ruze-hidden") !== "0")
  }, [])
  const toggleRuzeHidden = () => setRuzeHidden(v => {
    sessionStorage.setItem("ruze-hidden", v ? "0" : "1")
    return !v
  })

  // Per-role DS ground: student = bone paper (root), růže = hacked terminal, teacher = teal night, GM = ink backstage
  const role = currentUser?.role
  const themeClass =
    role === "teacher" ? "theme-teal" :
    role === "gm"      ? "theme-ink"  :
    role === "ruze"    ? (ruzeHidden ? "" : "theme-ruze") : ""

  // Mirror the theme onto <body>: sheets/selects/dialogs render in portals
  // outside this tree and would otherwise resolve theme vars against :root.
  useEffect(() => {
    if (!themeClass) return
    document.body.classList.add(themeClass)
    return () => document.body.classList.remove(themeClass)
  }, [themeClass])

  if (!currentUser) return null
  if (role === "display") return <DisplayScreen />
  if (role === "library") {
    return (
      <div style={{ minHeight:"100vh", backgroundColor:"var(--c-bg)", color:"var(--c-text)" }}>
        <LibraryView />
      </div>
    )
  }

  return (
    <div className={themeClass} style={{ minHeight:"100vh", backgroundColor:"var(--c-bg)", color:"var(--c-text)" }}>
      <AlarmBannerStrip />
      <TopBar showBroadcast={["gm","teacher","ruze"].includes(role ?? "")} ruzeHidden={ruzeHidden} />
      {role === "student" || role === "ruze" ? (
        <>
          {role === "student"
            ? <StudentDashboard />
            : <RuzeDashboard hidden={ruzeHidden} onToggle={toggleRuzeHidden} />}
          <ToastContainer />
        </>
      ) : (
        <>
          <div style={{ maxWidth:1400, margin:"0 auto", padding:"24px 16px" }}>
            {role === "gm"      && <GMDashboard />}
            {role === "teacher" && <TeacherDashboard />}
          </div>
          <ToastContainer />
        </>
      )}
    </div>
  )
}

/** Herní panel přihlášené postavy. Kdo je přihlášený, ověřuje server (app/character/[id]/page.tsx). */
export function CharacterApp({ id }: { id: string }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <TooltipProvider>
          <GameProvider initialUserId={id}>
            <CharacterRouter />
          </GameProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
