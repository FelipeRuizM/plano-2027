import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  /** The main action, in the accent, as in the-data-app-v3 (CLAUDE.md §3). */
  primary: 'bg-accent px-5 text-ground disabled:bg-rule disabled:text-ink-3',
  /** Other actions: a thin frame, no fill. */
  secondary:
    'border border-ink-3 px-4 text-ink-0 disabled:border-rule disabled:text-ink-3',
  /** A small action at the end of a row. */
  quiet: 'px-3 text-ink-2',
  /** The second tap of an action that replaces or deletes data (CLAUDE.md §4). */
  confirm: 'bg-accent px-4 text-ground',
} as const

export type ButtonVariant = keyof typeof VARIANTS

/** A text button in the voice of the labels, at least 44 px tall (CLAUDE.md §3). */
export function Button({
  variant = 'secondary',
  type = 'button',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type={type}
      className={`h-12 shrink-0 rounded-sm font-mono text-label tracking-[0.14em] uppercase ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
