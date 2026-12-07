import { useState } from 'react'
import { Button } from '../../components/Button'
import { Section } from '../../components/Section'
import { useTwoTaps } from '../../components/useTwoTaps'
import { formatDayLabel } from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { formatCm, formatKg } from '../../lib/format'
import { RECENT_COUNT, recentWeighIns } from '../../lib/progress'
import { deleteWeighIn } from '../../lib/records'
import { useStore } from '../../state/useStore'

/** The latest 14 weigh-ins, each deleted with two taps (CLAUDE.md §6). */
export function RecentSection({ today }: { today: ISODate }) {
  const { state, update } = useStore()
  const { armed, tap } = useTwoTaps<ISODate>()
  const [notice, setNotice] = useState('')
  const recent = recentWeighIns(state.weighIns)

  return (
    <Section title="Últimas pesagens" note={`as ${RECENT_COUNT} mais recentes`}>
      {recent.length === 0 ? (
        <p>Nenhuma pesagem ainda.</p>
      ) : (
        <ul className="divide-y divide-rule border-t border-rule">
          {recent.map(({ date, kg, waistCm }) => {
            const day = formatDayLabel(date, today)
            const confirming = armed === date
            return (
              <li key={date} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="text-ink-1">{day}</p>
                  <p className="font-mono text-ink-0">
                    {formatKg(kg)}
                    <span className="ml-1 text-sm text-ink-2">kg</span>
                    {waistCm !== undefined && (
                      <>
                        <span className="text-ink-2"> · </span>
                        {formatCm(waistCm)}
                        <span className="ml-1 text-sm text-ink-2">cm</span>
                      </>
                    )}
                  </p>
                </div>
                <Button
                  variant={confirming ? 'confirm' : 'quiet'}
                  // The quiet button's text lines up with the right edge.
                  className={confirming ? '' : '-mr-3'}
                  aria-label={
                    confirming
                      ? `Confirmar: apagar a pesagem de ${day}`
                      : `Apagar a pesagem de ${day}`
                  }
                  onClick={() => {
                    if (!tap(date)) {
                      setNotice('')
                      return
                    }
                    update((current) => deleteWeighIn(current, date))
                    setNotice(`Pesagem de ${day} apagada.`)
                  }}
                >
                  {confirming ? 'Confirmar' : 'Apagar'}
                </Button>
              </li>
            )
          })}
        </ul>
      )}
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink-2">
        {armed !== null ? 'Toque em Confirmar para apagar.' : notice}
      </p>
    </Section>
  )
}
