import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/Button'
import { Label } from '../../components/Label'
import { Section } from '../../components/Section'
import { formatDayLabel, isISODate, localTimestamp } from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { formatCm, formatKg, parseDecimal } from '../../lib/format'
import { recordWeighIn } from '../../lib/records'
import { KG_RANGE, WAIST_RANGE, isValidKg, isValidWaist } from '../../lib/storage'
import { useStore } from '../../state/useStore'

type Field = 'date' | 'kg' | 'waist'

const INPUT =
  'h-12 w-full rounded-sm border border-ink-3 bg-transparent px-3 font-mono text-ink-0 aria-invalid:border-accent'

/** A number field with its unit inside, like the weight of the Hoje tab. */
function NumberField({
  label,
  unit,
  value,
  invalid,
  describedBy,
  onChange,
}: {
  label: string
  unit: string
  value: string
  invalid: boolean
  describedBy: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block">
        <Label>{label}</Label>
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="next"
          value={value}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          className={`${INPUT} pr-10`}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-sm text-ink-2"
        >
          {unit}
        </span>
      </div>
    </div>
  )
}

/**
 * Logs a weigh-in on any day up to today, with an optional waist (CLAUDE.md §6). A day
 * that already has one gets its weight replaced; a blank waist keeps the old one (D-43).
 */
export function RecordSection({ today }: { today: ISODate }) {
  const { state, update } = useStore()
  // Null follows today, also past midnight, until another day is picked.
  const [picked, setPicked] = useState<ISODate | null>(null)
  const date = picked ?? today
  const [kgText, setKgText] = useState('')
  const [waistText, setWaistText] = useState('')
  const [invalid, setInvalid] = useState<Field | null>(null)
  const [message, setMessage] = useState('')
  const dateId = useId()
  const messageId = useId()

  const existing = isISODate(date) ? state.weighIns[date] : undefined

  const fail = (field: Field, text: string) => {
    setInvalid(field)
    setMessage(text)
  }

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isISODate(date) || date > today) {
      fail('date', 'Escolha uma data até hoje.')
      return
    }
    const kg = parseDecimal(kgText)
    if (kg === null || !isValidKg(kg)) {
      fail(
        'kg',
        `Digite um peso entre ${KG_RANGE.min} e ${KG_RANGE.max} kg, como 77,4.`,
      )
      return
    }
    let waist: number | null = null
    if (waistText.trim() !== '') {
      waist = parseDecimal(waistText)
      if (waist === null || !isValidWaist(waist)) {
        fail(
          'waist',
          `Digite a cintura entre ${WAIST_RANGE.min} e ${WAIST_RANGE.max} cm, como 84,5, ou deixe em branco.`,
        )
        return
      }
    }
    const waistCm = waist
    update((current) => recordWeighIn(current, date, kg, waistCm, localTimestamp()))
    setKgText('')
    setWaistText('')
    setInvalid(null)
    setMessage(
      `Salvo: ${formatDayLabel(date, today)} · ${formatKg(kg)} kg${
        waistCm === null ? '' : ` · ${formatCm(waistCm)} cm`
      }.`,
    )
  }

  const edit = (setter: (value: string) => void) => (value: string) => {
    setter(value)
    setInvalid(null)
    setMessage('')
  }

  return (
    <Section title="Registrar pesagem">
      <form onSubmit={save} noValidate>
        <label htmlFor={dateId} className="block">
          <Label>Data</Label>
        </label>
        <input
          id={dateId}
          type="date"
          value={date}
          max={today}
          required
          aria-invalid={invalid === 'date'}
          aria-describedby={messageId}
          onChange={(event) => edit(setPicked)(event.target.value)}
          className={`${INPUT} mt-2 appearance-none text-left`}
        />
        <p className="mt-2 min-h-5 text-sm text-ink-2">
          {existing &&
            `Já registrado: ${formatKg(existing.kg)} kg${
              existing.waistCm === undefined
                ? ''
                : ` · ${formatCm(existing.waistCm)} cm`
            }. Salvar troca o peso.`}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumberField
            label="Peso"
            unit="kg"
            value={kgText}
            invalid={invalid === 'kg'}
            describedBy={messageId}
            onChange={edit(setKgText)}
          />
          <NumberField
            label="Cintura · opcional"
            unit="cm"
            value={waistText}
            invalid={invalid === 'waist'}
            describedBy={messageId}
            onChange={edit(setWaistText)}
          />
        </div>

        <Button type="submit" variant="primary" className="mt-4 w-full">
          Salvar pesagem
        </Button>
        <p
          id={messageId}
          aria-live="polite"
          className={`mt-2 min-h-5 text-sm ${invalid === null ? 'text-ink-2' : 'text-accent'}`}
        >
          {message}
        </p>
      </form>
    </Section>
  )
}
