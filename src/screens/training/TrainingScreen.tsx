import { ExerciseList } from '../../components/ExerciseList'
import { Fold } from '../../components/Fold'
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
import type { Phase, Workout } from '../../data/plan'
import { formatShortRange } from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { phaseDates, workoutAbout } from '../../lib/day'
import { deloadOf, phaseOf, scheduleOf, workoutById } from '../../lib/plan'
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

/** A workout of 9.4 as a fold: its day of 9.3, name and main lift; today's is marked. */
function WorkoutFold({ workout, today }: { workout: Workout; today: ISODate }) {
  const day = week.find((row) => row.workout === workout.id)?.day ?? ''
  const isToday = scheduleOf(today).workout?.id === workout.id
  return (
    <Fold
      head={
        <span className="min-w-0" aria-current={isToday ? 'date' : undefined}>
          <Label tone={isToday ? 'accent' : 'muted'} className="block">
            {day}
            {isToday && ' · hoje'}
          </Label>
          <span className="mt-0.5 block text-lg font-medium text-ink-0">
            {workout.name}
          </span>
          <span className="block text-sm text-ink-2">{workoutAbout(workout)}</span>
        </span>
      }
    >
      <ExerciseList exercises={workout.exercises} />
    </Fold>
  )
}

/**
 * The Treinos tab, built for a quick look (D-48): the 5 workouts, each one tap away and
 * today's marked, then the rest of 9.1 and 9.3 to 9.6 folded. The order of the folds
 * puts what is used at the gym first, in place of the order of D-37.
 */
export function TrainingScreen({ today }: { today: ISODate }) {
  const phase = phaseOf(today)

  return (
    <>
      <TabHeader title="Treinos" today={today} />

      <Section title="Os 5 treinos" note={sections.workouts.note}>
        <p className="text-sm text-ink-2">{workoutNotes.intro}</p>
        <div className="mt-3 border-b border-rule">
          {workouts.map((workout) => (
            <WorkoutFold key={workout.id} workout={workout} today={today} />
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-2">{workoutNotes.outro}</p>
      </Section>

      <Fold title={execution.progression.title}>
        <LabeledList items={execution.progression.items} />
      </Fold>

      <Fold title={execution.loads.title}>
        <LoadsTable />
        <p className="mt-3">{execution.loads.note}</p>
      </Fold>

      <Fold title={execution.sets.title}>
        <LabeledList items={execution.sets.items} />
      </Fold>

      <Fold title={sections.deloads.title} note={sections.deloads.note}>
        <p>{deloadRule}</p>
        <div className="mt-3">
          <DeloadList today={today} />
        </div>
      </Fold>

      <Fold title={execution.joints.title}>
        <BulletList items={execution.joints.items} />
      </Fold>

      <Fold title={execution.tightWeek.title}>
        <BulletList items={execution.tightWeek.items} />
      </Fold>

      <Fold title={sections.week.title}>
        <WeekTable />
      </Fold>

      <Fold title={phaseTables.training}>
        <StackedTable
          rows={phases}
          title={(row) => row.name}
          aside={phaseDates}
          columns={TRAINING_COLUMNS}
          isCurrent={(row) => row.id === phase.id}
        />
      </Fold>

      <CardioSections today={today} />
    </>
  )
}
