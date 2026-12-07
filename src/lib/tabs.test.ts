import { describe, expect, it } from 'vitest'
import { TABS, tabFromHash } from './tabs'

describe('tabFromHash', () => {
  it('reads the 5 tabs from the hash', () => {
    expect(TABS.map((tab) => tabFromHash(`#${tab.id}`))).toEqual([
      'hoje',
      'semana',
      'dieta',
      'treinos',
      'progresso',
    ])
  })

  it('falls back to Hoje', () => {
    expect(tabFromHash('')).toBe('hoje')
    expect(tabFromHash('#')).toBe('hoje')
    expect(tabFromHash('#Semana')).toBe('hoje')
    expect(tabFromHash('#outra')).toBe('hoje')
  })
})
