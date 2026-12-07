import { Fragment } from 'react'

/** " · ~225 kcal · 23 g" after a 9.7 snack option; a line never breaks inside a tag. */
export function OptionTags({ tags }: { tags: readonly string[] }) {
  return (
    <span className="text-sm text-ink-2">
      {tags.map((tag) => (
        <Fragment key={tag}>
          {' '}
          <span className="whitespace-nowrap">· {tag}</span>
        </Fragment>
      ))}
    </span>
  )
}
