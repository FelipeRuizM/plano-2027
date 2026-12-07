import { Label } from '../../components/Label'
import { LabeledList, TermList } from '../../components/lists'
import { Fold } from '../../components/Fold'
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
import { capitalize, formatPlain } from '../../lib/format'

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
 * 9.12 and "Como medir" of 9.13, in the order of the brief's section 6 (D-41), folded
 * (D-48). The Sunday checklist is on the Semana tab (D-3).
 */
export function PlanSections() {
  const half = Math.ceil(planWeights.points.length / 2)
  return (
    <>
      <Fold title={planWeights.title} note={planWeights.note}>
        <div className="grid grid-cols-2 gap-6">
          <PointTable points={planWeights.points.slice(0, half)} />
          <PointTable points={planWeights.points.slice(half)} />
        </div>
        <p className="mt-4 text-sm">{planWeights.footnote}</p>
      </Fold>

      <Fold title={adjustmentRules.title}>
        {/* Too long for the row: the note opens with the fold. */}
        <p className="mb-3 text-sm text-ink-2">{capitalize(adjustmentRules.note)}</p>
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
      </Fold>

      <Fold title={keyDates.title}>
        <LabeledList items={keyDates.items} />
      </Fold>

      <Fold title={goals.title}>
        <LabeledList items={goals.items} />
      </Fold>

      <Fold title={howToMeasure.title}>
        <LabeledList items={howToMeasure.items} />
      </Fold>
    </>
  )
}
