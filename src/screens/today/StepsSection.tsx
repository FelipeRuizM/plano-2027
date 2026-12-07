import { Checkbox } from '../../components/Checkbox'
import { Section } from '../../components/Section'
import { splitAmount } from '../../lib/format'
import { phaseOf } from '../../lib/plan'
import { setDayFlag } from '../../lib/records'
import { useStore } from '../../state/useStore'
import type { DayProps } from './types'

/** The phase's daily steps goal from 9.1 (CLAUDE.md §6). */
export function StepsSection({ date, readOnly }: DayProps) {
  const { state, update } = useStore()
  const steps = phaseOf(date).steps
  // "8–10 mil": the figure big, "mil" small like the other units.
  const amount = splitAmount(steps)

  return (
    <Section title="Passos">
      <p>
        <span className="font-mono text-fig text-ink-0">{amount?.value ?? steps}</span>
        {amount && (
          <span className="ml-1 font-mono text-sm text-ink-2">{amount.unit}</span>
        )}
        <span className="ml-2 text-sm text-ink-2">por dia</span>
      </p>
      <div className="mt-3">
        <Checkbox
          checked={state.days[date]?.steps === true}
          disabled={readOnly}
          onChange={(done) =>
            update((current) => setDayFlag(current, date, 'steps', done))
          }
        >
          Meta de passos batida
        </Checkbox>
      </div>
    </Section>
  )
}
