"use client"

import React, { useEffect, useState } from "react"
import { IconLogout } from "@tabler/icons-react"
import { WikiPanel } from "@/components/panels/wiki"
import { useGame } from "@/lib/game-context"
import { romanNumeral } from "@/lib/utils"

const KAICHI_OPTIONS = [0,1,2,3,4,5,6,7,8]

export function LibraryView() {
  const { logout } = useGame()
  const [kaichi, setKaichi] = useState(0)

  // volba stupně přežije refresh, nový login začíná na nule
  useEffect(() => {
    const saved = Number(sessionStorage.getItem("library-kaichi"))
    if (saved >= 0 && saved <= 8) setKaichi(saved)
  }, [])
  function changeKaichi(k: number) {
    sessionStorage.setItem("library-kaichi", String(k))
    setKaichi(k)
  }

  return (
    <>
      <header className="hra-in hra-on-desk hra-title">
        <div className="hra-top-side">
          <span className="hra-brand"><img src="/akano3-kruh.png" alt="Akano3" width={40} height={42} /></span>
          <h1>Knihovna</h1>
        </div>
        <div className="hra-top-side">
          <label className="hra-who">
            Stupeň čišiki
            <select className="hra-select" value={kaichi} onChange={e => changeKaichi(Number(e.target.value))}>
              {KAICHI_OPTIONS.map(k => (
                <option key={k} value={k}>{k === 0 ? "0" : romanNumeral(k)}</option>
              ))}
            </select>
          </label>
          <button onClick={logout} className="hra-btn"><IconLogout size={16} /> Odejít</button>
        </div>
      </header>

      <div className="hra-sheet">
        <WikiPanel characterId="LIB1" kaichiLevel={kaichi} kaichiOverride={kaichi} />
      </div>
    </>
  )
}
