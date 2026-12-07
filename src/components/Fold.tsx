import type { ReactNode } from 'react'
import { capitalize } from '../lib/format'
import { Label } from './Label'

/** The + and − of a fold follow its own <details>, not one it sits in. */
const SHUT = '[details[open]>summary>&]:hidden'
const OPEN = 'hidden [details[open]>summary>&]:inline'

/**
 * Reference one tap away (D-47): a hairline row with its label and a +, which opens in
 * place. A native <details>, so the browser and screen readers handle the opening. Its
 * content stays mounted while closed, so a form in it keeps what was typed.
 */
export function Fold({
  title,
  note = null,
  head,
  id,
  open = false,
  children,
}: {
  title?: string
  note?: string | null
  /** Replaces the title and note, for a row that says more (a workout and its day). */
  head?: ReactNode
  /** A fold with an `id` can be the target of a link on the same tab (D-36). */
  id?: string
  /** Open when the tab shows up: on the day it is used. */
  open?: boolean
  children: ReactNode
}) {
  return (
    <details
      id={id}
      open={open}
      className="scroll-mt-[calc(env(safe-area-inset-top)_+_1rem)] border-t border-rule"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
        {head ?? (
          <span className="min-w-0">
            <Label className="block">{title}</Label>
            {note !== null && (
              <span className="mt-1 block text-sm text-ink-2">{capitalize(note)}</span>
            )}
          </span>
        )}
        <span aria-hidden="true" className={`font-mono text-xl text-ink-2 ${SHUT}`}>
          +
        </span>
        <span aria-hidden="true" className={`font-mono text-xl text-ink-2 ${OPEN}`}>
          −
        </span>
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  )
}
