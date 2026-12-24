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

  // Vzhled drží app/hra.css: okrové tělo, pozadí podle role. Skrytá Růže vypadá
  // jako student, odkrytá má vlastní téma. Projekce má zatím vzhled ve své komponentě.
  const role = currentUser?.role
  const themeClass =
    !role || role === "display" ? "" :
    role === "ruze" && !ruzeHidden ? "theme-ruze" : "hra"
  const lookRole = role === "ruze" ? "student" : role

  // Totéž na <body>: dialogy, výběry a výsuvné panely se kreslí mimo tenhle strom.
  useEffect(() => {
    if (!themeClass || !lookRole) return
    const body = document.body
    body.classList.add(themeClass)
    body.dataset.role = lookRole
    return () => { body.classList.remove(themeClass); delete body.dataset.role }
  }, [themeClass, lookRole])

  if (!currentUser) return null
  if (role === "display") return <DisplayScreen />

  return (
    <div className={`${themeClass} hra-desk`} data-role={lookRole}>
      {role !== "library" && <>
        <AlarmBannerStrip />
        <TopBar showBroadcast={role !== "student"} ruzeHidden={ruzeHidden} />
      </>}
      <div className="hra-page" style={role === "library" ? { paddingTop:16 } : undefined}>
        {role === "student" && <StudentDashboard />}
        {role === "ruze"    && <RuzeDashboard hidden={ruzeHidden} onToggle={toggleRuzeHidden} />}
        {role === "teacher" && <TeacherDashboard />}
        {role === "gm"      && <GMDashboard />}
        {role === "library" && <LibraryView />}
      </div>
      {role !== "library" && <ToastContainer />}
    </div>
  )
}

/** Herní panel přihlášené postavy. Kdo je přihlášený, ověřuje server (app/character/[id]/page.tsx). */
export function CharacterApp({ id }: { id: string }) {
  return (
    <ErrorBoundary>
      <TooltipProvider>
        <GameProvider initialUserId={id}>
          <CharacterRouter />
        </GameProvider>
      </TooltipProvider>
    </ErrorBoundary>
  )
}
