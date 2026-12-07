import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/Button'
import { Section } from '../../components/Section'
import { StatRow } from '../../components/StatRow'
import { addDays, localTimestamp } from '../../lib/dates'
import { countText, formatKg, parseDecimal } from '../../lib/format'
import { planWeightForWeek } from '../../lib/plan'
import { recordWeight } from '../../lib/records'
import { averageBetween } from '../../lib/rules'
import { KG_RANGE, isValidKg } from '../../lib/storage'
import { useStore } from '../../state/useStore'
import type { DayProps } from './types'

/**
 * The day's weight: typed with a comma or a point and saved with one tap. Below it,
 * the day's value, the average of the last 7 days with its count (D-19) and the plan
 * weight for the week (D-9).
 */
export function WeightSection({ date, readOnly }: DayProps) {
  const { state, update } = useStore()
  const [text, setText] = useState('')
  const [status, setStatus] = useState<'idle' | 'saved' | 'invalid'>('idle')
  const input = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const messageId = useId()

  const logged = state.weighIns[date]
  const week = averageBetween(state.weighIns, addDays(date, -6), date)
  const plan = planWeightForWeek(date)

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const kg = parseDecimal(text)
    if (kg === null || !isValidKg(kg)) {
      setStatus('invalid')
      return
    }
    update((current) => recordWeight(current, date, kg, localTimestamp()))
    setText('')
    setStatus('saved')
    // Closes the iPhone keyboard, which has no return key in decimal mode.
    input.current?.blur()
  }

  const message =
    status === 'invalid'
      ? `Digite um peso entre ${KG_RANGE.min} e ${KG_RANGE.max} kg, como 77,4.`
      : status === 'saved' && logged
        ? `Salvo: ${formatKg(logged.kg)} kg.`
        : ''

  return (
    <Section title="Peso">
      <form onSubmit={save} className="flex gap-3">
        <label htmlFor={inputId} className="sr-only">
          Peso em kg
        </label>
        <div className="relative min-w-0 flex-1">
          <input
            id={inputId}
            ref={input}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            value={text}
            disabled={readOnly}
            aria-invalid={status === 'invalid'}
            aria-describedby={messageId}
            onChange={(event) => {
              setText(event.target.value)
              setStatus('idle')
            }}
            className="h-12 w-full rounded-sm border border-ink-3 bg-transparent pr-10 pl-3 font-mono text-ink-0 disabled:border-rule"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-sm text-ink-2"
          >
            kg
          </span>
        </div>
        <Button type="submit" variant="primary" disabled={readOnly}>
          Salvar
        </Button>
      </form>
      <p
        id={messageId}
        aria-live="polite"
        className={`mt-2 min-h-5 text-sm ${status === 'invalid' ? 'text-accent' : 'text-ink-2'}`}
      >
        {message}
      </p>

      <dl className="mt-2 border-t border-rule">
        <StatRow label="Do dia" value={logged ? formatKg(logged.kg) : null} unit="kg" />
        <StatRow
          label="Média de 7 dias"
          value={week ? formatKg(week.average) : null}
          unit="kg"
          note={week ? countText(week.count, 'pesagem', 'pesagens') : null}
        />
        <StatRow
          label="Plano da semana"
          value={plan === null ? null : formatKg(plan)}
          unit="kg"
        />
      </dl>
    </Section>
  )
}
