import { describe, expect, it } from 'vitest'
import brief from '../../CLAUDE_CODE_PROMPT.md?raw'
import * as plan from './plan'
import type { Labeled, Titled, WorkoutId } from './plan'

/**
 * D-28: section 9 of the brief is the source of truth for plan.ts.
 *
 * The brief is split into blocks: headings, paragraphs, list items and table rows. Table
 * header rows are column labels, not content, so they are skipped. The same blocks are
 * rebuilt from plan.ts and compared in order, so a changed, missing, reordered or
 * invented text fails. A second check makes sure every string in plan.ts is in the brief.
 */

/** Where plan.ts may differ from the brief. Each change needs a decision (D-n). */
const EXEMPTIONS: readonly { from: string; to: string; decision: string }[] = [
  { from: '(seção 9.10)', to: '(veja Meus ingredientes)', decision: 'D-36' },
]

/** Sentences of section 9 that tell the developer what to do; they aren't data. */
const DEV_NOTES = {
  approximateDates:
    'As aproximadas aparecem com "(data aproximada)" na interface; confirmar quando a UBCO publicar o calendário 2027/28.',
}

/** Keys whose values are code, not content. */
const CODE_KEYS = new Set(['id', 'phase', 'workout', 'cardio', 'until', 'kind'])

// The brief ---------------------------------------------------------------------------

const isSeparator = (line: string) => /^\|\s*-{3}/.test(line)
const cells = (line: string) =>
  line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim())

/** Section 9 as blocks, with wrapped lines joined by one space and no bold markers. */
function parseSection9(markdown: string): string[] {
  const lines = markdown.split(/\r?\n/)
  const blocks: string[] = []
  let open: { kind: 'paragraph' | 'item'; text: string } | null = null
  const flush = () => {
    if (open) blocks.push(open.text)
    open = null
  }

  for (
    let i = lines.findIndex((line) => line.startsWith('## 9.')) + 1;
    i < lines.length;
    i++
  ) {
    const line = lines[i] ?? ''
    const item = /^(- |\d+\. )/.exec(line)
    if (line.trim() === '') {
      flush()
    } else if (line.startsWith('### ')) {
      flush()
      blocks.push(`# ${line.replace(/^### 9\.\d+ /, '')}`)
    } else if (line.startsWith('|')) {
      flush()
      // Skip separator rows and the header row above each one.
      if (!isSeparator(line) && !isSeparator(lines[i + 1] ?? '')) {
        blocks.push(`| ${cells(line).join(' | ')}`)
      }
    } else if (item) {
      flush()
      open = { kind: 'item', text: line }
    } else if (open && (open.kind === 'paragraph' || /^\s/.test(line))) {
      open.text += ` ${line.trim()}`
    } else {
      flush()
      open = { kind: 'paragraph', text: line }
    }
  }
  flush()
  return blocks.map((block) => block.replaceAll('**', ''))
}

// plan.ts -------------------------------------------------------------------------------

const kg = (value: number) => String(value).replace('.', ',')
const dash = (value: string | null) => value ?? '—'
const heading = ({ title, note }: Titled) =>
  note === null ? title : `${title} (${note})`
const row = (...values: string[]) => `| ${values.join(' | ')}`
const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`)
const numbered = (items: readonly string[]) =>
  items.map((item, i) => `${i + 1}. ${item}`)
const labeled = (items: readonly Labeled[]) =>
  bullets(items.map(({ label, text }) => `${label} ${text}`))
const workoutName = (id: WorkoutId) =>
  plan.workouts.find((w) => w.id === id)?.name ?? id

/** The 9.12 table puts the 14 points side by side, in two columns of 7. */
function planWeightRows(): string[] {
  const { points } = plan.planWeights
  const half = Math.ceil(points.length / 2)
  return points.slice(0, half).map((left, i) => {
    const right = points[half + i]
    return row(left.date, kg(left.kg), '', right?.date ?? '', right ? kg(right.kg) : '')
  })
}

/** Section 9 rebuilt from plan.ts, block by block, in the brief's order. */
function renderSection9(): string[] {
  const { sections: s, cardio, execution, cutMenu, calorieBlocks } = plan
  const { mealPrep, supplements, adjustmentRules, endOfCut } = plan
  return [
    `# ${heading(s.phases)}`,
    plan.phaseTables.diet,
    ...plan.phases.map((p) =>
      row(
        p.name,
        dash(p.start),
        p.end,
        p.kcal,
        p.protein,
        dash(p.fat),
        dash(p.carbs),
        p.pace,
        p.menu,
      ),
    ),
    plan.phaseTables.training,
    ...plan.phases.map((p) => row(p.name, p.training, p.steps, p.zone2)),

    `# ${heading(s.deloads)}`,
    plan.deloadRule,
    ...plan.deloads.map((d) => row(d.from, d.to, d.reason)),
    DEV_NOTES.approximateDates,

    `# ${heading(s.week)}`,
    ...plan.week.map((d) =>
      row(
        d.day,
        d.workout === null ? plan.REST_DAY : workoutName(d.workout),
        d.cardioLabel,
        d.extra ?? '',
      ),
    ),

    `# ${heading(s.workouts)}`,
    plan.workoutNotes.intro,
    ...plan.workouts.flatMap((w) => [
      [w.name, ...(w.focus === null ? [] : [w.focus]), `principal: ${w.main}`].join(
        ' · ',
      ),
      ...numbered(w.exercises.map((e) => `${e.name} · ${e.sets} × ${e.reps}`)),
    ]),
    plan.workoutNotes.outro,

    `# ${heading(s.execution)}`,
    execution.sets.title,
    ...labeled(execution.sets.items),
    execution.loads.title,
    ...execution.loads.rows.map((r) => row(r.exercise, r.best, r.start)),
    execution.loads.note,
    execution.progression.title,
    ...labeled(execution.progression.items),
    execution.joints.title,
    ...bullets(execution.joints.items),
    execution.tightWeek.title,
    ...bullets(execution.tightWeek.items),

    `# ${heading(s.cardio)}`,
    cardio.intro,
    ...cardio.types.map((t) => row(t.label, t.text)),
    cardio.runTitle,
    ...cardio.run.map((r) => row(r.label, r.thursday, r.saturday)),
    `Quinta acrescenta "${cardio.thursdayAddition}"; sábado, "${cardio.saturdayAddition}"`,
    heading(cardio.runWalk),
    ...numbered(cardio.runWalk.steps),
    ...labeled(cardio.runWalk.notes),
    cardio.cold.title,
    ...bullets(cardio.cold.items),
    cardio.care.title,
    ...bullets(cardio.care.items),

    `# ${heading(s.cutMenu)}`,
    cutMenu.intro,
    ...cutMenu.meals.flatMap((m) => [
      [m.name, ...m.tags].join(' · '),
      ...bullets(m.items),
      ...bullets(m.options.map((o) => [o.text, ...o.tags].join(' · '))),
      ...(m.note === null ? [] : [m.note]),
    ]),

    `# ${heading(s.calorieBlocks)}`,
    ...calorieBlocks.blocks.map((b) =>
      row(`${b.id} · ${b.name}`, b.what, `+${b.kcal}`),
    ),
    ...labeled(calorieBlocks.byPhase),

    `# ${heading(s.swaps)}`,
    ...plan.swaps.map((x) => row(x.instead, x.use)),

    `# ${heading(s.ingredients)}`,
    ...plan.ingredients.map((x) => row(x.name, x.how)),

    `# ${heading(s.more)}`,
    `${plan.burger.title} · ${plan.burger.note}`,
    ...bullets(plan.burger.items),
    `${mealPrep.title} · ${mealPrep.note} ${mealPrep.intro}`,
    ...labeled(mealPrep.items),
    plan.eatingOut.title,
    ...bullets(plan.eatingOut.items),
    supplements.title,
    ...supplements.rows.map((x) => row(x.name, x.how)),
    supplements.note,
    plan.sleep.title,
    ...bullets(plan.sleep.items),
    plan.practicalRules.title,
    ...numbered(plan.practicalRules.items),

    `# ${heading(s.weight)}`,
    heading(plan.planWeights),
    ...planWeightRows(),
    plan.planWeights.footnote,
    heading(adjustmentRules),
    ...adjustmentRules.rows.map((r) => row(r.situation, r.action)),
    `${endOfCut.label} ${endOfCut.text}`,
    plan.keyDates.title,
    ...labeled(plan.keyDates.items),
    plan.goals.title,
    ...labeled(plan.goals.items),

    `# ${heading(s.measuring)}`,
    plan.howToMeasure.title,
    ...labeled(plan.howToMeasure.items),
    heading(plan.sundayChecklist),
    ...bullets(plan.sundayChecklist.items),
  ]
}

/** Puts the brief's text back where an exemption changed it. */
const undoExemptions = (text: string) =>
  EXEMPTIONS.reduce((result, { from, to }) => result.replaceAll(to, from), text)

/** Every string in a value, except under CODE_KEYS. */
function strings(value: unknown, key = ''): string[] {
  if (CODE_KEYS.has(key)) return []
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap((item) => strings(item))
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => strings(v, k))
  }
  return []
}

// Tests ---------------------------------------------------------------------------------

describe('plan.ts against section 9 of the brief', () => {
  const blocks = parseSection9(brief)

  it('finds the 13 subsections of section 9', () => {
    expect(blocks.filter((block) => block.startsWith('# '))).toHaveLength(13)
  })

  it('rebuilds section 9 block by block: nothing missing, changed or out of order', () => {
    expect(renderSection9().map(undoExemptions)).toEqual(blocks)
  })

  it('has no text that is not in the brief', () => {
    const corpus = blocks.join('\n')
    const invented = Object.values(plan)
      .flatMap((value) => strings(value))
      .map(undoExemptions)
      .filter((text) => !corpus.includes(text))
    expect(invented).toEqual([])
  })

  it('ties every exemption to a decision', () => {
    for (const { decision } of EXEMPTIONS) expect(decision).toMatch(/^D-\d+$/)
  })
})
