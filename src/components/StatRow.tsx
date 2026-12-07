import { Label } from './Label'

/** A labeled figure on a hairline row: "Plano da semana ······ 77,0 kg". In a `dl`. */
export function StatRow({
  label,
  value,
  unit = null,
  note = null,
}: {
  label: string
  /** Null shows a dash. */
  value: string | null
  unit?: string | null
  note?: string | null
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-rule py-3">
      <Label as="dt">{label}</Label>
      <dd className="text-right">
        <span className="font-mono text-xl text-ink-0">{value ?? '—'}</span>
        {value !== null && unit !== null && (
          <span className="ml-1 font-mono text-sm text-ink-2">{unit}</span>
        )}
        {note !== null && <span className="block text-xs text-ink-2">{note}</span>}
      </dd>
    </div>
  )
}
