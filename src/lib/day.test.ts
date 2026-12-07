import { describe, expect, it } from 'vitest'
import { phases, workouts } from '../data/plan'
import {
  blocksOf,
  exerciseParts,
  phaseDates,
  phaseLine,
  warmupOf,
  workoutAbout,
  workoutNotesOf,
} from './day'
import { workoutById } from './plan'

describe('phaseLine', () => {
  it('says when the cut starts while in the Preparação', () => {
    expect(phaseLine('2026-12-06')).toBe('Preparação · Corte começa em 4 jan')
  })

  it('counts the week of the phase', () => {
    expect(phaseLine('2027-01-18')).toBe('Corte · semana 3 de 12')
    expect(phaseLine('2027-04-26')).toBe('Bulk limpo · semana 1 de 33')
    expect(phaseLine('2027-12-31')).toBe('Festas · semana 3 de 3')
  })

  it('names only the phase after the plan ends', () => {
    expect(phaseLine('2028-01-03')).toBe('Festas')
  })
})

describe('phaseDates', () => {
  it('writes each phase from its first to its last day', () => {
    expect(phases.map(phaseDates)).toEqual([
      'até 3 jan',
      '4 jan – 28 mar',
      '29 mar – 25 abr',
      '26 abr – 12 dez',
      '13–31 dez',
    ])
  })
})

describe('workoutAbout', () => {
  it('gives the focus and the main lift, or only the main lift (D-14)', () => {
    expect(workoutAbout(workoutById('push'))).toBe(
      'peito, ombro, tríceps · principal: supino inclinado',
    )
    expect(workoutAbout(workoutById('upper'))).toBe('principal: supino reto')
  })
})

describe('warmupOf', () => {
  it('warms up every training day, with the McGill on Wednesday and Friday (D-33)', () => {
    expect(warmupOf('2027-01-04').map((item) => item.label)).toEqual(['Aquecimento:'])
    expect(warmupOf('2027-01-06').map((item) => item.label)).toEqual([
      'Aquecimento:',
      'Quarta e sexta:',
    ])
    expect(warmupOf('2027-01-08').map((item) => item.label)).toEqual([
      'Aquecimento:',
      'Quarta e sexta:',
    ])
  })

  it('has no warm-up on rest days', () => {
    expect(warmupOf('2027-01-09')).toEqual([])
    expect(warmupOf('2027-01-10')).toEqual([])
  })
})

describe('workoutNotesOf', () => {
  it('reminds the Preparação of its lighter weeks', () => {
    expect(workoutNotesOf('2026-12-07')).toEqual([
      '3–4 treinos por semana com as rotinas novas, 1 série de trabalho a menos por exercício',
    ])
  })

  it('gives the deload rule in deload weeks (D-34)', () => {
    expect(workoutNotesOf('2027-02-17')).toEqual([
      'Metade das séries, mesmas cargas (ou 10% a menos), 3–4 reps sobrando.',
    ])
  })

  it('has no notes on ordinary and rest days', () => {
    expect(workoutNotesOf('2027-01-05')).toEqual([])
    expect(workoutNotesOf('2027-02-20')).toEqual([])
  })
})

describe('blocksOf', () => {
  it('adds A in the Manutenção and the Festas, and A, B and C in the Bulk (D-32)', () => {
    expect(blocksOf('prep')).toEqual([])
    expect(blocksOf('cut')).toEqual([])
    expect(blocksOf('maintenance').map((block) => block.id)).toEqual(['A'])
    expect(blocksOf('holidays').map((block) => block.id)).toEqual(['A'])
    expect(blocksOf('bulk').map((block) => block.name)).toEqual([
      'Shake turbinado',
      'Mais arroz',
      'Ovos',
    ])
  })
})

describe('exerciseParts', () => {
  const exercise = (name: string) => {
    const found = workouts
      .flatMap((w) => w.exercises)
      .find((e) => e.name.startsWith(name))
    if (!found) throw new Error(`No exercise ${name}`)
    return exercise_(found)
  }
  const exercise_ = exerciseParts

  it('splits the cue after the Hevy name', () => {
    expect(exercise('Leg Press Horizontal (Machine), pés')).toEqual({
      name: 'Leg Press Horizontal (Machine)',
      cue: 'pés altos na plataforma',
      sets: 2,
      reps: '10–12',
      repsNote: null,
    })
  })

  it('splits the note in parentheses after the reps', () => {
    expect(exercise('Pull Up')).toMatchObject({
      reps: 'o máximo',
      repsNote: '(meta: 6–10)',
    })
    expect(exercise('Hip Adduction')).toMatchObject({
      reps: '12–15',
      repsNote: '(opcional)',
    })
  })

  it('keeps names with parentheses or "ou" whole', () => {
    expect(exercise('Seated Row (Machine) ou')).toMatchObject({
      name: 'Seated Row (Machine) ou Iso-Lateral Row (Machine)',
      cue: null,
      reps: '6–10',
      repsNote: null,
    })
  })
})
