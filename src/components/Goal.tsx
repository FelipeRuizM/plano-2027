import { splitAmount } from '../lib/format'
import { Label } from './Label'

/** A 9.1 goal: the figure big when there is one, the sentence otherwise (D-15). */
export function Goal({ label, text }: { label: string; text: string }) {
  const amount = splitAmount(text)
  return (
    <div className="min-w-0">
      <Label as="p">{label}</Label>
      {amount ? (
        <p className="mt-2">
          <span className="font-mono text-fig text-ink-0">{amount.value}</span>
          <span className="ml-1 font-mono text-sm text-ink-2">{amount.unit}</span>
          {amount.note && (
            <span className="mt-1 block text-sm text-ink-2">{amount.note}</span>
          )}
        </p>
      ) : (
        <p className="mt-2 text-ink-0">{text}</p>
      )}
    </div>
  )
}
