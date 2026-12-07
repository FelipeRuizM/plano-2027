import { Label } from '../../components/Label'
import { LabeledList, TermList } from '../../components/lists'
import { Section } from '../../components/Section'
import {
  adjustmentRules,
  endOfCut,
  goals,
  howToMeasure,
  keyDates,
  planWeights,
} from '../../data/plan'
import type { PlanPoint } from '../../data/plan'
import { formatShortDate } from '../../lib/dates'
import { formatPlain } from '../../lib/format'

/** Half of the 9.12 plan points, as the brief splits them in two columns. */
function PointTable({ points }: { points: readonly PlanPoint[] }) {
  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-rule">
          <th scope="col" className="pb-2 text-left font-normal">
            <Label>Data</Label>
          </th>
          <th scope="col" className="pb-2 text-right font-normal">
            <Label>kg</Label>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-rule">
        {points.map(({ date, kg }) => (
          <tr key={date}>
            <td className="py-2">{formatShortDate(date)}</td>
            <td className="py-2 text-right font-mono text-ink-0">{formatPlain(kg)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * 9.12 and "Como medir" of 9.13, in the order of the brief's section 6 (D-41). The
 * Sunday checklist is on the Semana tab (D-3).
 */
export function PlanSections() {
  const half = Math.ceil(planWeights.points.length / 2)
  return (
    <>
      <Section title={planWeights.title} note={planWeights.note}>
        <div className="grid grid-cols-2 gap-6">
          <PointTable points={planWeights.points.slice(0, half)} />
          <PointTable points={planWeights.points.slice(half)} />
        </div>
        <p className="mt-4 text-sm">{planWeights.footnote}</p>
      </Section>

      <Section title={adjustmentRules.title} note={adjustmentRules.note}>
        <TermList
          rows={adjustmentRules.rows.map((row) => ({
            term: row.situation,
            text: row.action,
          }))}
        />
        <p className="mt-4">
          <span className="font-medium text-ink-0">{endOfCut.label}</span>{' '}
          {endOfCut.text}
        </p>
      </Section>

      <Section title={keyDates.title}>
        <LabeledList items={keyDates.items} />
      </Section>

      <Section title={goals.title}>
        <LabeledList items={goals.items} />
      </Section>

      <Section title={howToMeasure.title}>
        <LabeledList items={howToMeasure.items} />
      </Section>
    </>
  )
}
