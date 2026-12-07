import type { ISODate } from '../lib/dates'
import { phaseLine } from '../lib/day'
import { Label } from './Label'

/** The title of a reference tab and today's phase line, in the accent. */
export function TabHeader({ title, today }: { title: string; today: ISODate }) {
  return (
    <header className="pb-6">
      <h1 className="text-2xl leading-tight font-medium text-ink-0">{title}</h1>
      <Label as="p" tone="accent" className="mt-2">
        {phaseLine(today)}
      </Label>
    </header>
  )
}
