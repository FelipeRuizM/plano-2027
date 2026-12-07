import type { ReactNode } from 'react'
import { BlockList } from '../../components/BlockList'
import { Goal } from '../../components/Goal'
import { Label } from '../../components/Label'
import { BulletList, LabeledList, NumberedList, TermList } from '../../components/lists'
import { OptionTags } from '../../components/OptionTags'
import { Section } from '../../components/Section'
import { StackedTable } from '../../components/StackedTable'
import type { Column } from '../../components/StackedTable'
import { TabHeader } from '../../components/TabHeader'
import {
  burger,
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
  swaps,
} from '../../data/plan'
import type { Meal, Phase } from '../../data/plan'
import type { ISODate } from '../../lib/dates'
import { phaseDates } from '../../lib/day'
import { phaseOf } from '../../lib/plan'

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

/** Brings a section of this tab into view, leaving alone the hash that picks the tab. */
function JumpLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a
      href="#dieta"
      onClick={(event) => {
        event.preventDefault()
        const target = document.getElementById(to)
        target?.scrollIntoView()
        target?.focus({ preventScroll: true })
      }}
      className="text-ink-0 underline decoration-ink-2 underline-offset-4"
    >
      {children}
    </a>
  )
}

/** The lunch's "(veja Meus ingredientes)", with a link to that section (D-36). */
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

/** A meal of 9.7: its header, its items or options, and its note. */
function MealBlock({ meal }: { meal: Meal }) {
  return (
    <article className="mt-6">
      <h3 className="text-lg font-medium text-ink-0">{meal.name}</h3>
      <p className="text-sm text-ink-2">{meal.tags.join(' · ')}</p>
      {meal.items.length > 0 && (
        <div className="mt-2">
          <BulletList items={meal.items} render={linkIngredients} />
        </div>
      )}
      {meal.options.length > 0 && (
        <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-ink-2">
          {meal.options.map((option) => (
            <li key={option.text}>
              {option.text}
              <OptionTags tags={option.tags} />
            </li>
          ))}
        </ul>
      )}
      {meal.note !== null && <p className="mt-2 text-sm">{meal.note}</p>}
    </article>
  )
}

/**
 * The Dieta tab: the goals of today's phase, the 9.1 table with it marked, then 9.7 to
 * 9.11 in the order of the brief's section 6 (CLAUDE.md §6, D-37).
 */
export function DietScreen({ today }: { today: ISODate }) {
  const phase = phaseOf(today)

  return (
    <>
      <TabHeader title="Dieta" today={today} />

      <Section title="Metas da fase">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6">
          <Goal label="Calorias" text={phase.kcal} />
          <Goal label="Proteína" text={phase.protein} />
          <Goal label="Gordura" text={phase.fat ?? '—'} />
          <Goal label="Carboidrato" text={phase.carbs ?? '—'} />
        </div>
        <dl className="mt-6 space-y-3">
          <div>
            <Label as="dt">Ritmo esperado</Label>
            <dd className="mt-1 text-ink-0">{phase.pace}</dd>
          </div>
          <div>
            <Label as="dt">Cardápio</Label>
            <dd className="mt-1 text-ink-0">{phase.menu}</dd>
          </div>
        </dl>
      </Section>

      <Section title={phaseTables.diet} note={sections.phases.note}>
        <StackedTable
          rows={phases}
          title={(row) => row.name}
          aside={phaseDates}
          columns={DIET_COLUMNS}
          isCurrent={(row) => row.id === phase.id}
        />
      </Section>

      <Section title={sections.cutMenu.title} note={sections.cutMenu.note}>
        <p>{cutMenu.intro}</p>
        {cutMenu.meals.map((meal) => (
          <MealBlock key={meal.id} meal={meal} />
        ))}
      </Section>

      <Section title={sections.calorieBlocks.title} note={sections.calorieBlocks.note}>
        <BlockList blocks={calorieBlocks.blocks} />
        <div className="mt-4">
          <LabeledList items={calorieBlocks.byPhase} />
        </div>
      </Section>

      <Section id={INGREDIENTS_ID} title={sections.ingredients.title}>
        <TermList
          rows={ingredients.map((row) => ({ term: row.name, text: row.how }))}
        />
      </Section>

      <Section title={burger.title} note={burger.note}>
        <BulletList items={burger.items} />
      </Section>

      <Section title={sections.swaps.title}>
        <TermList rows={swaps.map((row) => ({ term: row.instead, text: row.use }))} />
      </Section>

      <Section title={mealPrep.title} note={mealPrep.note}>
        <p>{mealPrep.intro}</p>
        <div className="mt-4">
          <LabeledList items={mealPrep.items} />
        </div>
      </Section>

      <Section title={eatingOut.title}>
        <BulletList items={eatingOut.items} />
      </Section>

      <Section title={supplements.title}>
        <TermList
          rows={supplements.rows.map((row) => ({ term: row.name, text: row.how }))}
        />
        <p className="mt-3">{supplements.note}</p>
      </Section>

      <Section title={sleep.title}>
        <BulletList items={sleep.items} />
      </Section>

      <Section title={practicalRules.title}>
        <NumberedList items={practicalRules.items} />
      </Section>
    </>
  )
}
