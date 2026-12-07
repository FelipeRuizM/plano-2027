import { useId, useState } from 'react'
import { BlockList } from '../../components/BlockList'
import { Checkbox } from '../../components/Checkbox'
import { Goal } from '../../components/Goal'
import { Label } from '../../components/Label'
import { MealDetails } from '../../components/MealDetails'
import { OptionTags } from '../../components/OptionTags'
import { Section } from '../../components/Section'
import { cutMenu } from '../../data/plan'
import type { Meal } from '../../data/plan'
import { blocksOf } from '../../lib/day'
import { phaseOf, scheduleOf } from '../../lib/plan'
import { setMeal } from '../../lib/records'
import { useStore } from '../../state/useStore'
import type { DayProps } from './types'

/**
 * A meal as a checkbox with its 9.7 header (D-31). The snack shows its options; the
 * other meals open their items and swaps with the + on the right (D-48).
 */
function MealRow({ meal, date, readOnly }: DayProps & { meal: Meal }) {
  const { state, update } = useStore()
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const hasItems = meal.items.length > 0

  return (
    <li>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <Checkbox
            checked={state.days[date]?.meals?.[meal.id] === true}
            disabled={readOnly}
            onChange={(done) =>
              update((current) => setMeal(current, date, meal.id, done))
            }
          >
            <span className="text-ink-0">{meal.name}</span>
            <span className="block text-sm text-ink-2">{meal.tags.join(' · ')}</span>
          </Checkbox>
        </div>
        {hasItems && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={`Itens: ${meal.name}`}
            onClick={() => setOpen(!open)}
            // The 44px target, with its sign lined up on the right edge.
            className="-mr-3 grid size-11 shrink-0 place-items-center font-mono text-xl text-ink-2"
          >
            {open ? '−' : '+'}
          </button>
        )}
      </div>

      {hasItems ? (
        <div id={detailsId} hidden={!open} className="mb-4 ml-9">
          <MealDetails meal={meal} />
        </div>
      ) : (
        <ul className="mb-2 ml-9 space-y-1.5">
          {meal.options.map((option) => (
            <li key={option.text} className="text-sm text-ink-1">
              {option.text}
              <OptionTags tags={option.tags} />
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

/** Goals of the phase, the 4 meals of 9.7 and the blocks to add (CLAUDE.md §6). */
export function FoodSection(day: DayProps) {
  const phase = phaseOf(day.date)
  const { mealPrep } = scheduleOf(day.date)
  const blocks = blocksOf(phase.id)

  return (
    <Section title="Comida">
      <div className="grid grid-cols-2 gap-x-4">
        <Goal label="Calorias" text={phase.kcal} />
        <Goal label="Proteína" text={phase.protein} />
      </div>

      {/* The 9.1 "Cardápio" of the phase (D-32). */}
      <p className="mt-5 text-ink-1">{phase.menu}</p>
      {mealPrep && <p className="mt-1 font-medium text-ink-0">Dia de meal prep</p>}

      <ul className="mt-3">
        {cutMenu.meals.map((meal) => (
          <MealRow key={meal.id} meal={meal} {...day} />
        ))}
      </ul>

      {blocks.length > 0 && (
        <div className="mt-5">
          <Label as="h3">Blocos a somar</Label>
          <div className="mt-2">
            <BlockList blocks={blocks} />
          </div>
        </div>
      )}
    </Section>
  )
}
