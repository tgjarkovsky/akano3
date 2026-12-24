"use client"

import React from "react"
import { Button } from "@/components/ui/button"

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <main className="hra hra-desk hra-gate">
          <div className="hra-gate-in">
            <div className="hra-sheet" role="alert">
              <h1>Něco se pokazilo</h1>
              <p>Zkus to znovu. Když se chyba vrátí, ukaž tuhle zprávu organizátorům:</p>
              <pre>{this.state.error.message}</pre>
              <Button onClick={() => this.setState({ error: null })}>Zkusit znovu</Button>
            </div>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
