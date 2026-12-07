import { Label } from '../components/Label'
import { APP_VERSION } from '../version'
import { ComingSoon } from './ComingSoon'

/** The Progresso tab. Phase 4 fills it in; the version is in its footer (CLAUDE.md §0). */
export function ProgressScreen() {
  return (
    <>
      <ComingSoon title="Progresso" />
      <footer className="mt-12 border-t border-rule pt-4">
        <Label as="p">
          Plano 2027 · <span className="normal-case">v{APP_VERSION}</span>
        </Label>
      </footer>
    </>
  )
}
