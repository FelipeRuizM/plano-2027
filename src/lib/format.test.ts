import { describe, expect, it } from 'vitest'
import {
  capitalize,
  countText,
  formatChange,
  formatCm,
  formatDecimal,
  formatKg,
  formatPlain,
  parseDecimal,
  splitAmount,
} from './format'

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

describe('parseDecimal', () => {
  it('reads a comma or a point', () => {
    expect(parseDecimal('77,4')).toBe(77.4)
    expect(parseDecimal('77.4')).toBe(77.4)
    expect(parseDecimal(' 78 ')).toBe(78)
    expect(parseDecimal('77,')).toBe(77)
    expect(parseDecimal('77,45')).toBe(77.45)
  })

  it('rejects anything else', () => {
    for (const text of ['', ',5', '77,4,1', '1.077,4', '-77', '77 kg', 'abc']) {
      expect(parseDecimal(text)).toBeNull()
    }
  })
})

describe('splitAmount', () => {
  it('splits the figure, the unit and the rest of a 9.1 goal', () => {
    expect(splitAmount('2.200 kcal')).toEqual({
      value: '2.200',
      unit: 'kcal',
      note: null,
    })
    expect(splitAmount('~2.750 kcal (manutenção + 250)')).toEqual({
      value: '~2.750',
      unit: 'kcal',
      note: '(manutenção + 250)',
    })
    expect(splitAmount('160 g ou mais')).toEqual({
      value: '160',
      unit: 'g',
      note: 'ou mais',
    })
  })

  it('reads the steps goal in thousands', () => {
    expect(splitAmount('8–10 mil')).toEqual({ value: '8–10', unit: 'mil', note: null })
    expect(splitAmount('7 mil')).toEqual({ value: '7', unit: 'mil', note: null })
  })

  it('leaves sentences alone (D-15)', () => {
    expect(splitAmount('Como hoje, registrando tudo')).toBeNull()
    expect(splitAmount('Subir aos poucos até 180 g')).toBeNull()
  })

  it('leaves the 9.1 fat and carbohydrate goals readable', () => {
    expect(splitAmount('50–65 g')).toEqual({ value: '50–65', unit: 'g', note: null })
    expect(splitAmount('~230 g')).toEqual({ value: '~230', unit: 'g', note: null })
  })
})

describe('capitalize', () => {
  it('capitalizes the first letter only', () => {
    expect(capitalize('domingo e quarta, ~1 hora cada.')).toBe(
      'Domingo e quarta, ~1 hora cada.',
    )
    expect(capitalize('~2.150 kcal')).toBe('~2.150 kcal')
    expect(capitalize('')).toBe('')
  })
})

describe('formats of the Progresso tab', () => {
  it('writes a waist with 1 decimal', () => {
    expect(formatCm(84)).toBe('84,0')
    expect(formatCm(84.46)).toBe('84,5')
  })

  it('writes a number of the brief as the brief does', () => {
    expect(formatPlain(78)).toBe('78')
    expect(formatPlain(74.8)).toBe('74,8')
    expect(formatPlain(-0.5)).toBe(`${MINUS}0,5`)
  })

  it('counts in the singular and the plural', () => {
    expect(countText(1, 'pesagem', 'pesagens')).toBe('1 pesagem')
    expect(countText(0, 'pesagem', 'pesagens')).toBe('0 pesagens')
    expect(countText(14, 'pesagem', 'pesagens')).toBe('14 pesagens')
  })
})
