import { useId } from 'react'
import type { ReactNode } from 'react'
import { Label } from './Label'

/** A block of a screen: a hairline on top, its label, its content. No cards (CLAUDE.md §3). */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="border-t border-rule pt-4 pb-6">
      <Label as="h2" id={id} className="block">
        {title}
      </Label>
      <div className="mt-3">{children}</div>
    </section>
  )
}
