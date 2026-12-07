import { CheckIcon } from './CheckIcon'

/** A workout or cardio marked done, in the Semana tab: the checked box of Hoje, smaller. */
export function DoneMark() {
  return (
    <span className="relative grid size-5 shrink-0 place-items-center rounded-sm bg-ink-0 text-ground">
      <CheckIcon className="size-3.5" />
      <span className="sr-only">feito</span>
    </span>
  )
}
