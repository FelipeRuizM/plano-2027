import type { ReactNode } from 'react'
import type { Labeled } from '../data/plan'
import { Label } from './Label'

/** Sentences of the brief in a list, with a dim marker and no icons (CLAUDE.md §3). */
export function BulletList({
  items,
  render = (item) => item,
}: {
  items: readonly string[]
  /** How to show an item, when part of it is a link (D-36). */
  render?: (item: string) => ReactNode
}) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-ink-2">
      {items.map((item) => (
        <li key={item}>{render(item)}</li>
      ))}
    </ul>
  )
}

/** A numbered list of the brief. The marked item is where the plan is now. */
export function NumberedList({
  items,
  marked = null,
  markLabel = '',
}: {
  items: readonly string[]
  /** The number of the item to mark, from 1. */
  marked?: number | null
  markLabel?: string
}) {
  return (
    <ol className="space-y-2">
      {items.map((item, i) => {
        const number = i + 1
        const isMarked = number === marked
        return (
          <li key={item} className="grid grid-cols-[1.75rem_1fr]">
            <span className={`font-mono ${isMarked ? 'text-accent' : 'text-ink-2'}`}>
              {number}.
            </span>
            <span className={isMarked ? 'text-ink-0' : undefined}>
              {item}
              {isMarked && (
                <Label tone="accent" className="mt-0.5 block">
                  {markLabel}
                </Label>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Items that open with a bold label, as in the brief ("Aquecimento: …"). */
export function LabeledList({ items }: { items: readonly Labeled[] }) {
  return (
    <ul className="space-y-3">
      {items.map(({ label, text }) => (
        <li key={label}>
          <span className="font-medium text-ink-0">{label}</span> {text}
        </li>
      ))}
    </ul>
  )
}

export interface Term {
  term: string
  text: string
}

/** A two-column table of the brief, too wide for a phone: each term over its text. */
export function TermList({ rows }: { rows: readonly Term[] }) {
  return (
    <dl className="divide-y divide-rule border-t border-rule">
      {rows.map(({ term, text }) => (
        <div key={term} className="py-3">
          <dt className="font-medium text-ink-0">{term}</dt>
          <dd className="mt-1">{text}</dd>
        </div>
      ))}
    </dl>
  )
}
