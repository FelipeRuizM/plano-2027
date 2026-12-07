/**
 * Numbers in pt-BR (CLAUDE.md §5): decimal comma, and the minus sign (U+2212) the brief
 * uses. Weights get 1 decimal and changes 2 (D-27). Also small text helpers for the UI.
 */

const MINUS = '−'

/** The text with a capital first letter, for a 9.x note shown on a line of its own. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** A sign only when the rounded value isn't zero; "+" only when `signed`. */
export function formatDecimal(value: number, digits: number, signed = false): string {
  const fixed = Math.abs(value).toFixed(digits)
  const sign = Number(fixed) === 0 ? '' : value < 0 ? MINUS : signed ? '+' : ''
  return `${sign}${fixed.replace('.', ',')}`
}

/** "76,5". */
export function formatKg(kg: number): string {
  return formatDecimal(kg, 1)
}

/** A waist in cm, with 1 decimal like the weight: "84,5". */
export function formatCm(cm: number): string {
  return formatDecimal(cm, 1)
}

/** A number of the brief as the brief writes it: 78 → "78", 74.8 → "74,8". */
export function formatPlain(value: number): string {
  return String(value).replace('.', ',').replace('-', MINUS)
}

/** "1 pesagem", "3 pesagens". */
export function countText(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

/** "+0,25" or "−0,50". */
export function formatChange(kg: number): string {
  return formatDecimal(kg, 2, true)
}

/** A number typed with a comma or a point, like "77,4" or "77.4"; null if it isn't one. */
export function parseDecimal(text: string): number | null {
  const match = /^(\d+)(?:[.,](\d*))?$/.exec(text.trim())
  if (!match) return null
  return Number(`${match[1]}.${match[2] || '0'}`)
}

export interface Amount {
  value: string
  unit: string
  note: string | null
}

/**
 * Splits a 9.1 goal into the figure to show big, its unit and the rest:
 * "8–10 mil" → "8–10", "mil";
 * "~2.750 kcal (manutenção + 250)" → "~2.750", "kcal", "(manutenção + 250)". Null when
 * the goal is a sentence, as in the Preparação (D-15).
 */
export function splitAmount(text: string): Amount | null {
  const match = /^(~?\d[\d.–]*) (kcal|g|mil)(?: (.+))?$/.exec(text)
  if (!match) return null
  return { value: match[1] ?? '', unit: match[2] ?? '', note: match[3] ?? null }
}
