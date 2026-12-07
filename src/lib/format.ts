/**
 * Numbers in pt-BR (CLAUDE.md §5): decimal comma, and the minus sign (U+2212) the brief
 * uses. Weights get 1 decimal and changes 2 (D-27).
 */

const MINUS = '−'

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

/** "+0,25" or "−0,50". */
export function formatChange(kg: number): string {
  return formatDecimal(kg, 2, true)
}
