import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Label } from '../../components/Label'
import { Section } from '../../components/Section'
import { addDays, localTimestamp } from '../../lib/dates'
import { formatKg, parseDecimal } from '../../lib/format'
import { planWeightForWeek } from '../../lib/plan'
import { recordWeight } from '../../lib/records'
import { averageBetween } from '../../lib/rules'
import { KG_RANGE, isValidKg } from '../../lib/storage'
import { useStore } from '../../state/useStore'
import type { DayProps } from './types'

function Stat({
  label,
  kg,
  note = null,
}: {
  label: string
  kg: number | null
  note?: string | null
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-rule py-3">
      <Label as="dt">{label}</Label>
      <dd className="text-right">
        <span className="font-mono text-xl text-ink-0">
          {kg === null ? '—' : formatKg(kg)}
        </span>
        {kg !== null && <span className="ml-1 font-mono text-sm text-ink-2">kg</span>}
        {note && <span className="block text-xs text-ink-2">{note}</span>}
      </dd>
    </div>
  )
}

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
        <button
          type="submit"
          disabled={readOnly}
          className="h-12 shrink-0 rounded-sm bg-accent px-5 font-mono text-label tracking-[0.14em] text-ground uppercase disabled:bg-rule disabled:text-ink-3"
        >
          Salvar
        </button>
      </form>
      <p
        id={messageId}
        aria-live="polite"
        className={`mt-2 min-h-5 text-sm ${status === 'invalid' ? 'text-accent' : 'text-ink-2'}`}
      >
        {message}
      </p>

      <dl className="mt-2 border-t border-rule">
        <Stat label="Do dia" kg={logged?.kg ?? null} />
        <Stat
          label="Média de 7 dias"
          kg={week?.average ?? null}
          note={
            week ? `${week.count} ${week.count === 1 ? 'pesagem' : 'pesagens'}` : null
          }
        />
        <Stat label="Plano da semana" kg={plan} />
      </dl>
    </Section>
  )
}
