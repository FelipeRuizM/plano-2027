import type { ReactNode } from 'react'

/**
 * A checkbox row with a 44px target (CLAUDE.md §3). The native input stays in the page
 * for keyboards and screen readers; the box next to it only shows its state. Checked is
 * ink-0, not the accent, which is kept for the phase, the active tab and the average.
 */
export function Checkbox({
  checked,
  onChange,
  disabled = false,
  children,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <label
      className={`relative flex min-h-11 items-start gap-3 py-2.5 has-[:disabled]:opacity-50 ${disabled ? '' : 'cursor-pointer'}`}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        aria-hidden="true"
        className="grid size-6 shrink-0 place-items-center rounded-sm border border-ink-3 text-transparent peer-checked:border-ink-0 peer-checked:bg-ink-0 peer-checked:text-ground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="none">
          <path
            d="M3.5 8.5l3 3 6-7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
          />
        </svg>
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  )
}
