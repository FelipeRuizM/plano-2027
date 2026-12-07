import type { ReactNode } from 'react'

const TONES = {
  muted: 'text-ink-2',
  bright: 'text-ink-0',
  accent: 'text-accent',
} as const

/** Small mono capitals, letter-spaced: the voice of every label (CLAUDE.md §3). */
export function Label({
  children,
  tone = 'muted',
  as: As = 'span',
  id,
  className = '',
}: {
  children: ReactNode
  tone?: keyof typeof TONES
  as?: 'span' | 'p' | 'h2' | 'h3' | 'dt'
  id?: string | undefined
  className?: string
}) {
  return (
    <As
      id={id}
      className={`font-mono text-label tracking-[0.14em] uppercase ${TONES[tone]} ${className}`}
    >
      {children}
    </As>
  )
}
