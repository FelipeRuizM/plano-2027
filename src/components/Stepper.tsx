const ARROW = 'grid size-11 place-items-center font-mono text-xl text-ink-1'

/**
 * ‹ Hoje ›: one step back or forward, and back to today (CLAUDE.md §6). Each step is
 * announced to screen readers, since the heading it changes is elsewhere.
 */
export function Stepper({
  name,
  previous,
  next,
  atToday,
  onStep,
  onToday,
  current,
}: {
  /** What the arrows move through, for screen readers: "Dias", "Semanas". */
  name: string
  previous: string
  next: string
  atToday: boolean
  onStep: (direction: -1 | 1) => void
  onToday: () => void
  /** Where the steps have led, read out after each one: "Segunda, 7 de dezembro". */
  current: string
}) {
  return (
    <div role="group" aria-label={name} className="-mr-3 flex items-center">
      <button
        type="button"
        aria-label={previous}
        onClick={() => onStep(-1)}
        className={ARROW}
      >
        ‹
      </button>
      <button
        type="button"
        disabled={atToday}
        onClick={onToday}
        className="h-11 px-2 font-mono text-label tracking-[0.14em] text-ink-0 uppercase disabled:text-ink-3"
      >
        Hoje
      </button>
      <button
        type="button"
        aria-label={next}
        onClick={() => onStep(1)}
        className={ARROW}
      >
        ›
      </button>
      <p aria-live="polite" className="sr-only">
        {current}
      </p>
    </div>
  )
}
