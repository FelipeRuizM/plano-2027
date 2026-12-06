import { APP_VERSION } from './version'

// Phase 0 placeholder: proves the deploy, the /plano-2027/ base path and that both
// font families load from it.
export function App() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <h1 className="text-2xl font-medium text-ink-0">
        Plano 2027 · <span className="font-mono">v{APP_VERSION}</span>
      </h1>
    </main>
  )
}
