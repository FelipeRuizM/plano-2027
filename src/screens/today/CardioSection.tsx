import { Checkbox } from '../../components/Checkbox'
import { Section } from '../../components/Section'
import { cardioOf } from '../../lib/plan'
import { setDayFlag } from '../../lib/records'
import { useStore } from '../../state/useStore'
import type { DayProps } from './types'

/** The day's cardio from 9.6; the checkbox only on session days (D-17). */
export function CardioSection({ date, readOnly }: DayProps) {
  const { state, update } = useStore()
  const cardio = cardioOf(date)

  return (
    <Section title="Cardio">
      <h3 className="text-lg font-medium text-ink-0">{cardio.title}</h3>
      {cardio.detail.map((line) => (
        <p key={line} className="mt-1 text-ink-1">
          {line}
        </p>
      ))}
      {cardio.session && (
        <div className="mt-3">
          <Checkbox
            checked={state.days[date]?.cardio === true}
            disabled={readOnly}
            onChange={(done) =>
              update((current) => setDayFlag(current, date, 'cardio', done))
            }
          >
            Cardio feito
          </Checkbox>
        </div>
      )}
    </Section>
  )
}
