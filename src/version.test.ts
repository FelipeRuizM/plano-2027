import { describe, expect, it } from 'vitest'
import { APP_VERSION } from './version'

describe('APP_VERSION', () => {
  it('is major.minor', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+$/)
  })
})
