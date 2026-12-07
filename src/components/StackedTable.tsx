import { Fragment } from 'react'
import { Label } from './Label'

export interface Column<T> {
  label: string
  value: (row: T) => string
}

/**
 * A table of the brief too wide for a phone: one block per row, with the column names as
 * labels. The row the plan is in now is in the accent and says so (CLAUDE.md §6).
 */
export function StackedTable<T>({
  rows,
  title,
  aside,
  columns,
  isCurrent,
}: {
  rows: readonly T[]
  title: (row: T) => string
  /** Shown to the right of the title, like the dates of a phase. */
  aside?: (row: T) => string
  columns: readonly Column<T>[]
  isCurrent: (row: T) => boolean
}) {
  return (
    <ol className="divide-y divide-rule border-t border-rule">
      {rows.map((row) => {
        const current = isCurrent(row)
        return (
          <li
            key={title(row)}
            aria-current={current ? 'true' : undefined}
            className="py-3"
          >
            <div className="flex items-baseline justify-between gap-4">
              <Label as="h3" tone={current ? 'accent' : 'bright'}>
                {title(row)}
                {current && ' · atual'}
              </Label>
              {aside && (
                <span className="shrink-0 font-mono text-sm text-ink-2">
                  {aside(row)}
                </span>
              )}
            </div>
            <dl className="mt-2 grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-1.5">
              {columns.map((column) => (
                <Fragment key={column.label}>
                  <Label as="dt">{column.label}</Label>
                  <dd className="text-sm">{column.value(row)}</dd>
                </Fragment>
              ))}
            </dl>
          </li>
        )
      })}
    </ol>
  )
}
