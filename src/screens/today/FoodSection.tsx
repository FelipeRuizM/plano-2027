import { Checkbox } from '../../components/Checkbox'
import { Label } from '../../components/Label'
import { Section } from '../../components/Section'
import { cutMenu } from '../../data/plan'
import { blocksOf } from '../../lib/day'
import { splitAmount } from '../../lib/format'
import { phaseOf, scheduleOf } from '../../lib/plan'
import { setMeal } from '../../lib/records'
import { useStore } from '../../state/useStore'
import type { DayProps } from './types'

/** A 9.1 goal: the figure big when there is one, the sentence otherwise (D-15). */
function Goal({ label, text }: { label: string; text: string }) {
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

/** Goals of the phase, the 4 meals of 9.7 and the blocks to add (CLAUDE.md §6). */
export function FoodSection({ date, readOnly }: DayProps) {
  const { state, update } = useStore()
  const phase = phaseOf(date)
  const { mealPrep } = scheduleOf(date)
  const blocks = blocksOf(phase.id)
  const eaten = state.days[date]?.meals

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
          <li key={meal.id}>
            <Checkbox
              checked={eaten?.[meal.id] === true}
              disabled={readOnly}
              onChange={(done) =>
                update((current) => setMeal(current, date, meal.id, done))
              }
            >
              <span className="text-ink-0">{meal.name}</span>
              {/* The summary is the meal's 9.7 header (D-31). */}
              <span className="block text-sm text-ink-2">{meal.tags.join(' · ')}</span>
            </Checkbox>
            {meal.options.length > 0 && (
              <ul className="mb-2 ml-9 space-y-1.5">
                {meal.options.map((option) => (
                  <li key={option.text} className="text-sm text-ink-1">
                    {option.text}{' '}
                    <span className="text-ink-2">· {option.tags.join(' · ')}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {blocks.length > 0 && (
        <div className="mt-5">
          <Label as="h3">Blocos a somar</Label>
          <ul className="mt-2 divide-y divide-rule border-t border-rule">
            {blocks.map((block) => (
              <li key={block.id} className="py-2.5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-ink-0">
                    {block.id} · {block.name}
                  </span>
                  <span className="shrink-0 font-mono text-ink-0">
                    +{block.kcal}
                    <span className="ml-1 text-sm text-ink-2">kcal</span>
                  </span>
                </div>
                <p className="text-sm text-ink-2">{block.what}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}
