import { useId } from 'react'
import type { ReactNode } from 'react'
import { capitalize } from '../lib/format'
import { Label } from './Label'

/**
 * A block of a screen: a hairline on top, its label, the brief's note if it has one, and
 * its content. No cards (CLAUDE.md §3). A section with an `id` can be the target of a
 * link on the same tab (D-36): it takes the focus and stops below the status bar.
 */
export function Section({
  title,
  note = null,
  id,
  children,
}: {
  title: string
  note?: string | null
  id?: string
  children: ReactNode
}) {
  const headingId = useId()
  return (
    <section
      id={id}
      tabIndex={id === undefined ? undefined : -1}
      aria-labelledby={headingId}
      className="scroll-mt-[calc(env(safe-area-inset-top)_+_1rem)] border-t border-rule pt-4 pb-6"
    >
      <Label as="h2" id={headingId} className="block">
        {title}
      </Label>
      {note !== null && <p className="mt-1 text-sm text-ink-2">{capitalize(note)}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}
