import { Checkbox } from '../../components/Checkbox'
import { Section } from '../../components/Section'
import { exerciseParts, warmupOf, workoutNotesOf } from '../../lib/day'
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

  // The Superior has no focus in 9.4 (D-14).
  const about = [workout.focus, `principal: ${workout.main}`]
    .filter((part) => part !== null)
    .join(' · ')

  return (
    <Section title="Treino">
      <h3 className="text-xl font-medium text-ink-0">{workout.name}</h3>
      <p className="text-sm text-ink-2">{about}</p>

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

      <ol className="mt-4 border-t border-rule">
        {workout.exercises.map((exercise) => {
          const parts = exerciseParts(exercise)
          return (
            <li
              key={exercise.name}
              className="flex items-start justify-between gap-4 border-b border-rule py-3"
            >
              <span className="min-w-0 text-ink-1">
                {parts.name}
                {parts.cue && (
                  <span className="block text-sm text-ink-2">{parts.cue}</span>
                )}
              </span>
              <span className="shrink-0 text-right font-mono text-ink-0">
                {parts.sets} × {parts.reps}
                {parts.repsNote && (
                  <span className="block text-xs text-ink-2">{parts.repsNote}</span>
                )}
              </span>
            </li>
          )
        })}
      </ol>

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
