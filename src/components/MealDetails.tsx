import type { ReactNode } from 'react'
import { burger } from '../data/plan'
import type { Meal } from '../data/plan'
import { swapOf } from '../lib/diet'
import { Fold } from './Fold'
import { Label } from './Label'
import { BulletList } from './lists'
import { OptionTags } from './OptionTags'

/**
 * What a 9.7 meal is made of: each item with its 9.9 swap right below (D-47), the
 * snack's options and note, and for the dinner the 9.11 burger, which takes its place
 * 2–3 times a week.
 */
export function MealDetails({
  meal,
  render = (item) => item,
}: {
  meal: Meal
  /** How to show an item, when part of it is a link (D-36). */
  render?: (item: string) => ReactNode
}) {
  return (
    <>
      {meal.items.length > 0 && (
        <ul className="list-disc space-y-2.5 pl-5 marker:text-ink-2">
          {meal.items.map((item, index) => {
            const swap = swapOf(meal.id, index)
            return (
              <li key={item}>
                {render(item)}
                {swap !== null && (
                  <p className="mt-1 text-sm">
                    <Label className="mr-1.5">Troca</Label>
                    {swap}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {meal.options.length > 0 && (
        <ul className="list-disc space-y-2 pl-5 marker:text-ink-2">
          {meal.options.map((option) => (
            <li key={option.text}>
              {option.text}
              <OptionTags tags={option.tags} />
            </li>
          ))}
        </ul>
      )}
      {meal.note !== null && <p className="mt-2 text-sm">{meal.note}</p>}

      {/* "No lugar do jantar de frango" (9.11). */}
      {meal.id === 'dinner' && (
        <div className="mt-4">
          <Fold title={burger.title} note={burger.note}>
            <BulletList items={burger.items} />
          </Fold>
        </div>
      )}
    </>
  )
}
