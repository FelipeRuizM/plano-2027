import { useId } from 'react'
import type { ReactNode } from 'react'
import { capitalize } from '../lib/format'
import { Label } from './Label'

/**
 * A block of a screen: a hairline on top, its label, the brief's note if it has one, and
 * its content. No cards (CLAUDE.md §3). What isn't used every day goes in a `Fold`
 * instead (D-47).
 */
export function Section({
  title,
  note = null,
  children,
}: {
  title: string
  note?: string | null
  children: ReactNode
}) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="border-t border-rule pt-4 pb-6">
      <Label as="h2" id={headingId} className="block">
        {title}
      </Label>
      {note !== null && <p className="mt-1 text-sm text-ink-2">{capitalize(note)}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}
