import { Checkbox } from '../../components/Checkbox'
import { ExerciseList } from '../../components/ExerciseList'
import { Section } from '../../components/Section'
import { warmupOf, workoutAbout, workoutNotesOf } from '../../lib/day'
import { scheduleOf } from '../../lib/plan'
import { setDayFlag } from '../../lib/records'
import { useStore } from '../../state/useStore'
import type { DayProps } from './types'

/** The day's workout from 9.4, its warm-up and notes, or "Descanso" (CLAUDE.md §6). */
export function WorkoutSection({ date, readOnly }: DayProps) {
  const { state, update } = useStore()
  const { workout } = scheduleOf(date)

  if (workout === null) {
    return (
      <Section title="Treino">
        <p className="text-xl font-medium text-ink-0">Descanso</p>
      </Section>
    )
  }

  return (
    <Section title="Treino">
      <h3 className="text-xl font-medium text-ink-0">{workout.name}</h3>
      <p className="text-sm text-ink-2">{workoutAbout(workout)}</p>

      {workoutNotesOf(date).map((note) => (
        <p key={note} className="mt-3 text-ink-1">
          {note}
        </p>
      ))}

      <ul className="mt-4 space-y-2">
        {warmupOf(date).map((item) => (
          <li key={item.id} className="text-sm text-ink-1">
            <span className="font-medium text-ink-0">{item.label}</span> {item.text}
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <ExerciseList exercises={workout.exercises} />
      </div>

      <div className="mt-3">
        <Checkbox
          checked={state.days[date]?.workout === true}
          disabled={readOnly}
          onChange={(done) =>
            update((current) => setDayFlag(current, date, 'workout', done))
          }
        >
          Treino feito
        </Checkbox>
      </div>
    </Section>
  )
}
