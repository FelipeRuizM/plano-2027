import { Label } from '../../components/Label'
import { Section } from '../../components/Section'
import { StatRow } from '../../components/StatRow'
import { formatWeekRange } from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { countText, formatChange, formatKg } from '../../lib/format'
import { weekSummary } from '../../lib/progress'
import { MIN_WEIGH_INS, suggestion } from '../../lib/rules'
import type { Tone } from '../../lib/rules'
import { useStore } from '../../state/useStore'

/** ok = good, adjust = accent, info = ink-2 (CLAUDE.md §6). */
const TONE_CLASS: Record<Tone, string> = {
  ok: 'text-good',
  adjust: 'text-accent',
  info: 'text-ink-2',
}

/**
 * The top of Progresso: this week's average, big, with its count (D-19); the plan
 * weight for the week (D-9) and the difference; and the adjustment suggestion.
 */
export function WeekSection({ today }: { today: ISODate }) {
  const { state } = useStore()
  const week = weekSummary(today, state.weighIns)
  const advice = suggestion(today, state.weighIns)

  const count =
    week.count === 0
      ? 'Nenhuma pesagem nesta semana'
      : `${countText(week.count, 'pesagem', 'pesagens')}${
          week.count < MIN_WEIGH_INS ? ' · a semana conta a partir de 3' : ''
        }`

  return (
    <Section title="Esta semana" note={formatWeekRange(today)}>
      <Label as="p">Média</Label>
      <p className="mt-2">
        <span className="font-mono text-fig text-ink-0">
          {week.average === null ? '—' : formatKg(week.average)}
        </span>
        {week.average !== null && (
          <span className="ml-1 font-mono text-sm text-ink-2">kg</span>
        )}
      </p>
      <p className="mt-2 text-sm text-ink-2">{count}</p>

      <dl className="mt-4 border-t border-rule">
        <StatRow
          label="Plano da semana"
          value={week.plan === null ? null : formatKg(week.plan)}
          unit="kg"
        />
        <StatRow
          label="Diferença"
          value={week.difference === null ? null : formatChange(week.difference)}
          unit="kg"
        />
      </dl>

      <div className="mt-5" role="status">
        <Label as="p">Ajuste</Label>
        <p className={`mt-1 text-xl font-medium ${TONE_CLASS[advice.tone]}`}>
          {advice.title}
        </p>
        <p className="mt-1">{advice.detail}</p>
      </div>
    </Section>
  )
}
