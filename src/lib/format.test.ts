import { describe, expect, it } from 'vitest'
import { formatChange, formatDecimal, formatKg } from './format'

const MINUS = '−'

describe('pt-BR numbers', () => {
  it('writes weights with 1 decimal and a comma', () => {
    expect(formatKg(77)).toBe('77,0')
    expect(formatKg(76.84)).toBe('76,8')
  })

  it('writes changes with 2 decimals and a sign, using the minus sign of the brief', () => {
    expect(formatChange(0.25)).toBe('+0,25')
    expect(formatChange(-0.5)).toBe(`${MINUS}0,50`)
  })

  it('leaves zero without a sign once rounded', () => {
    expect(formatChange(-0.001)).toBe('0,00')
    expect(formatDecimal(0, 1, true)).toBe('0,0')
  })

  it('signs positive numbers only when asked', () => {
    expect(formatDecimal(3, 0)).toBe('3')
    expect(formatDecimal(-3, 0)).toBe(`${MINUS}3`)
  })
})
