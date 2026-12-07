import { ExerciseList } from '../../components/ExerciseList'
import { Label } from '../../components/Label'
import { BulletList, LabeledList } from '../../components/lists'
import { Section } from '../../components/Section'
import { StackedTable } from '../../components/StackedTable'
import type { Column } from '../../components/StackedTable'
import { TabHeader } from '../../components/TabHeader'
import {
  deloadRule,
  deloads,
  execution,
  phases,
  phaseTables,
  sections,
  week,
  workoutNotes,
  workouts,
} from '../../data/plan'
import type { Phase } from '../../data/plan'
import { formatShortRange } from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { phaseDates, workoutAbout } from '../../lib/day'
import { deloadOf, phaseOf, workoutById } from '../../lib/plan'
import { CardioSections } from './CardioSections'

/** The 9.1 "Treino e cardio" columns (D-35). */
const TRAINING_COLUMNS: readonly Column<Phase>[] = [
  { label: 'Treino', value: (phase) => phase.training },
  { label: 'Passos por dia', value: (phase) => phase.steps },
  { label: 'Zona 2 (terça)', value: (phase) => phase.zone2 },
]

/** 9.3 as day → workout → main lift (CLAUDE.md §6). */
function WeekTable() {
  return (
    <table className="w-full text-left">
      <thead className="border-b border-rule">
        <tr>
          <th scope="col" className="pr-3 pb-2 font-normal">
            <Label>Dia</Label>
          </th>
          <th scope="col" className="pr-3 pb-2 font-normal">
            <Label>Treino</Label>
          </th>
          <th scope="col" className="pb-2 text-right font-normal">
            <Label>Principal</Label>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-rule">
        {week.map((row) => {
          const workout = row.workout === null ? null : workoutById(row.workout)
          return (
            <tr key={row.day}>
              <th scope="row" className="py-2.5 pr-3 font-normal text-ink-2">
                {row.day}
              </th>
              <td className={`py-2.5 pr-3 ${workout ? 'text-ink-0' : 'text-ink-2'}`}>
                {workout?.name ?? 'Descanso'}
              </td>
              <td className="py-2.5 text-right text-sm">{workout?.main ?? ''}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** 9.5 "Cargas de partida (lb)": where to start, with the best recent set below. */
function LoadsTable() {
  return (
    <table className="w-full text-left">
      <thead className="border-b border-rule">
        <tr>
          <th scope="col" className="pr-4 pb-2 align-bottom font-normal">
            <Label className="block">Exercício</Label>
            <Label className="block">Melhor série recente</Label>
          </th>
          <th scope="col" className="w-[40%] pb-2 text-right align-bottom font-normal">
            <Label>Comece com</Label>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-rule">
        {execution.loads.rows.map((row) => (
          <tr key={row.exercise}>
            <th scope="row" className="py-2.5 pr-4 align-top font-normal">
              <span className="block">{row.exercise}</span>
              <span className="block font-mono text-sm text-ink-2">{row.best}</span>
            </th>
            <td className="py-2.5 text-right align-top font-mono text-ink-0">
              {row.start}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The 9.2 deload weeks with their dates; the one going on now is marked. */
function DeloadList({ today }: { today: ISODate }) {
  const current = deloadOf(today)
  return (
    <ol className="divide-y divide-rule border-t border-rule">
      {deloads.map((deload) => {
        const isCurrent = deload === current
        return (
          <li
            key={deload.from}
            aria-current={isCurrent ? 'true' : undefined}
            className="grid grid-cols-[8.5rem_1fr] items-baseline gap-x-3 py-2.5"
          >
            <span
              className={`font-mono text-sm ${isCurrent ? 'text-accent' : 'text-ink-0'}`}
            >
              {formatShortRange(deload.from, deload.to)}
            </span>
            <span>
              {deload.reason}
              {isCurrent && (
                <Label tone="accent" className="block">
                  Esta semana
                </Label>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * The Treinos tab: the 9.1 "Treino e cardio" table, then 9.3 to 9.5 in the order of the
 * brief's section 6, and 9.6 at the end (CLAUDE.md §6, D-35, D-37).
 */
export function TrainingScreen({ today }: { today: ISODate }) {
  const phase = phaseOf(today)

  return (
    <>
      <TabHeader title="Treinos" today={today} />

      <Section title={phaseTables.training}>
        <StackedTable
          rows={phases}
          title={(row) => row.name}
          aside={phaseDates}
          columns={TRAINING_COLUMNS}
          isCurrent={(row) => row.id === phase.id}
        />
      </Section>

      <Section title={sections.week.title}>
        <WeekTable />
      </Section>

      <Section title={execution.sets.title}>
        <LabeledList items={execution.sets.items} />
      </Section>

      <Section title="Os 5 treinos" note={sections.workouts.note}>
        <p>{workoutNotes.intro}</p>
        {workouts.map((workout) => (
          <article key={workout.id} className="mt-6">
            <h3 className="text-xl font-medium text-ink-0">{workout.name}</h3>
            <p className="text-sm text-ink-2">{workoutAbout(workout)}</p>
            <div className="mt-3">
              <ExerciseList exercises={workout.exercises} />
            </div>
          </article>
        ))}
        <p className="mt-4">{workoutNotes.outro}</p>
      </Section>

      <Section title={execution.loads.title}>
        <LoadsTable />
        <p className="mt-3">{execution.loads.note}</p>
      </Section>

      <Section title={execution.progression.title}>
        <LabeledList items={execution.progression.items} />
      </Section>

      <Section title={sections.deloads.title} note={sections.deloads.note}>
        <p>{deloadRule}</p>
        <div className="mt-3">
          <DeloadList today={today} />
        </div>
      </Section>

      <Section title={execution.joints.title}>
        <BulletList items={execution.joints.items} />
      </Section>

      <Section title={execution.tightWeek.title}>
        <BulletList items={execution.tightWeek.items} />
      </Section>

      <CardioSections today={today} />
    </>
  )
}
