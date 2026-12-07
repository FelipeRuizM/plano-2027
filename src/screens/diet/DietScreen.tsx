import type { ReactNode } from 'react'
import { BlockList } from '../../components/BlockList'
import { Fold } from '../../components/Fold'
import { Goal } from '../../components/Goal'
import { BulletList, LabeledList, NumberedList, TermList } from '../../components/lists'
import { MealDetails } from '../../components/MealDetails'
import { Section } from '../../components/Section'
import { StackedTable } from '../../components/StackedTable'
import type { Column } from '../../components/StackedTable'
import { TabHeader } from '../../components/TabHeader'
import {
  calorieBlocks,
  cutMenu,
  eatingOut,
  ingredients,
  mealPrep,
  phases,
  phaseTables,
  practicalRules,
  sections,
  sleep,
  supplements,
} from '../../data/plan'
import type { Phase } from '../../data/plan'
import type { ISODate } from '../../lib/dates'
import { phaseDates } from '../../lib/day'
import { blockLineOf } from '../../lib/diet'
import { phaseOf, scheduleOf } from '../../lib/plan'

const INGREDIENTS_ID = 'meus-ingredientes'

/** The 9.1 "Dieta e ritmo" columns, for all 5 phases (D-38). */
const DIET_COLUMNS: readonly Column<Phase>[] = [
  { label: 'Calorias', value: (phase) => phase.kcal },
  { label: 'Proteína', value: (phase) => phase.protein },
  { label: 'Gordura', value: (phase) => phase.fat ?? '—' },
  { label: 'Carboidrato', value: (phase) => phase.carbs ?? '—' },
  { label: 'Ritmo esperado', value: (phase) => phase.pace },
  { label: 'Cardápio', value: (phase) => phase.menu },
]

/**
 * Brings a part of this tab into view, leaving alone the hash that picks the tab. A
 * fold opens first (D-47).
 */
function JumpLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a
      href="#dieta"
      onClick={(event) => {
        event.preventDefault()
        const target = document.getElementById(to)
        if (!target) return
        if (target instanceof HTMLDetailsElement) target.open = true
        target.scrollIntoView()
        const focus = target.querySelector('summary') ?? target
        focus.focus({ preventScroll: true })
      }}
      className="text-ink-0 underline decoration-ink-2 underline-offset-4"
    >
      {children}
    </a>
  )
}

/** The lunch's "(veja Meus ingredientes)", with a link to that fold (D-36). */
function linkIngredients(text: string): ReactNode {
  const { title } = sections.ingredients
  const at = text.indexOf(title)
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <JumpLink to={INGREDIENTS_ID}>{title}</JumpLink>
      {text.slice(at + title.length)}
    </>
  )
}

/** The 9.8 lines, the one of today's phase in the accent. */
function BlockLines({ today }: { today: ISODate }) {
  const current = blockLineOf(phaseOf(today).id)
  return (
    <ul className="space-y-3">
      {calorieBlocks.byPhase.map((line) => {
        const isCurrent = line === current
        return (
          <li key={line.label} aria-current={isCurrent ? 'true' : undefined}>
            <span className={`font-medium ${isCurrent ? 'text-accent' : 'text-ink-0'}`}>
              {line.label}
            </span>{' '}
            <span className={isCurrent ? 'text-ink-0' : undefined}>{line.text}</span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The Dieta tab, built for a quick look (D-47): the phase's kcal and protein, the menu
 * with each swap under the item it replaces, the calorie blocks, and the rest of 9.1
 * and 9.7 to 9.11 folded, one tap away. Meal prep opens by itself on meal prep days.
 */
export function DietScreen({ today }: { today: ISODate }) {
  const phase = phaseOf(today)

  return (
    <>
      <TabHeader title="Dieta" today={today} />

      <Section title="Metas da fase">
        <div className="grid grid-cols-2 gap-x-4">
          <Goal label="Calorias" text={phase.kcal} />
          <Goal label="Proteína" text={phase.protein} />
        </div>
        {/* The 9.1 "Cardápio" of the phase (D-32). */}
        <p className="mt-5 text-ink-1">{phase.menu}</p>
      </Section>

      <Section title={sections.cutMenu.title} note={sections.cutMenu.note}>
        <p className="text-sm text-ink-2">{cutMenu.intro}</p>
        {cutMenu.meals.map((meal) => (
          <article key={meal.id} className="mt-6">
            <h3 className="text-lg font-medium text-ink-0">{meal.name}</h3>
            <p className="mb-2 text-sm text-ink-2">{meal.tags.join(' · ')}</p>
            <MealDetails meal={meal} render={linkIngredients} />
          </article>
        ))}
      </Section>

      <Section title={sections.calorieBlocks.title} note={sections.calorieBlocks.note}>
        <BlockList blocks={calorieBlocks.blocks} />
        <div className="mt-4">
          <BlockLines today={today} />
        </div>
      </Section>

      <Fold title={phaseTables.diet} note={sections.phases.note}>
        <StackedTable
          rows={phases}
          title={(row) => row.name}
          aside={phaseDates}
          columns={DIET_COLUMNS}
          isCurrent={(row) => row.id === phase.id}
        />
      </Fold>

      <Fold id={INGREDIENTS_ID} title={sections.ingredients.title}>
        <TermList
          rows={ingredients.map((row) => ({ term: row.name, text: row.how }))}
        />
      </Fold>

      <Fold
        title={mealPrep.title}
        note={mealPrep.note}
        open={scheduleOf(today).mealPrep}
      >
        <p>{mealPrep.intro}</p>
        <div className="mt-4">
          <LabeledList items={mealPrep.items} />
        </div>
      </Fold>

      <Fold title={eatingOut.title}>
        <BulletList items={eatingOut.items} />
      </Fold>

      <Fold title={supplements.title}>
        <TermList
          rows={supplements.rows.map((row) => ({ term: row.name, text: row.how }))}
        />
        <p className="mt-3">{supplements.note}</p>
      </Fold>

      <Fold title={sleep.title}>
        <BulletList items={sleep.items} />
      </Fold>

      <Fold title={practicalRules.title}>
        <NumberedList items={practicalRules.items} />
      </Fold>
    </>
  )
}
