import type { Exercise } from '../data/plan'
import { exerciseParts } from '../lib/day'

/** 9.4 exercises: the Hevy name on the left, sets × reps in mono on the right (CLAUDE.md §6). */
export function ExerciseList({ exercises }: { exercises: readonly Exercise[] }) {
  return (
    <ol className="border-t border-rule">
      {exercises.map((exercise) => {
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
  )
}
