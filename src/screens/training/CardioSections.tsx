import { Fold } from '../../components/Fold'
import { BulletList, LabeledList, NumberedList, TermList } from '../../components/lists'
import { StackedTable } from '../../components/StackedTable'
import type { Column } from '../../components/StackedTable'
import { cardio, sections } from '../../data/plan'
import type { RunRow } from '../../data/plan'
import type { ISODate } from '../../lib/dates'
import { capitalize } from '../../lib/format'
import { cardioTypeText, phaseOf, runRowOf, runWalkStep } from '../../lib/plan'

const RUN_COLUMNS: readonly Column<RunRow>[] = [
  { label: 'Quinta', value: (row) => row.thursday },
  { label: 'Sábado', value: (row) => row.saturday },
]

/**
 * 9.6 in full, folded at the end of the Treinos tab (D-35, D-48). The zone 2 text has
 * today's phase minutes; today's run row and run-walk step are marked.
 */
export function CardioSections({ today }: { today: ISODate }) {
  const phase = phaseOf(today)
  const run = runRowOf(today)
  const step = runWalkStep(today)

  return (
    <>
      <Fold title={sections.cardio.title}>
        <p>{cardio.intro}</p>
        <div className="mt-4">
          <TermList
            rows={cardio.types.map((type) => ({
              term: capitalize(type.label),
              text: cardioTypeText(type, phase),
            }))}
          />
        </div>
      </Fold>

      <Fold title={cardio.runTitle}>
        <StackedTable
          rows={cardio.run}
          title={(row) => row.label}
          columns={RUN_COLUMNS}
          isCurrent={(row) => row === run}
        />
        <p className="mt-3">
          {`Quinta acrescenta "${cardio.thursdayAddition}"; sábado, "${cardio.saturdayAddition}"`}
        </p>
      </Fold>

      <Fold title={cardio.runWalk.title}>
        {/* Too long for the row: the note opens with the fold. */}
        <p className="mb-3 text-sm text-ink-2">{capitalize(cardio.runWalk.note)}</p>
        <NumberedList
          items={cardio.runWalk.steps}
          marked={step?.step ?? null}
          markLabel="Etapa desta semana"
        />
        <div className="mt-4">
          <LabeledList items={cardio.runWalk.notes} />
        </div>
      </Fold>

      <Fold title={cardio.cold.title}>
        <BulletList items={cardio.cold.items} />
      </Fold>

      <Fold title={cardio.care.title}>
        <BulletList items={cardio.care.items} />
      </Fold>
    </>
  )
}
