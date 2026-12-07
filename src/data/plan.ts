/**
 * Section 9 of the brief (CLAUDE_CODE_PROMPT.md): the plan itself, typed.
 *
 * Every string is copied from the brief without changes. Lines that wrap in the markdown
 * are joined with one space and the bold markers are dropped. The numbers the logic uses
 * (sets, kcal, kg) are numbers. plan.test.ts rebuilds section 9 from this file and
 * compares it with the brief, so a changed, missing or invented word fails the tests
 * (D-28). Values under the keys `id`, `phase`, `workout`, `cardio`, `until` and `kind`
 * are code, not content.
 */
import type { ISODate } from '../lib/dates'

/** A heading, split where the brief puts a note in parentheses or after a "·". */
export interface Titled {
  title: string
  note: string | null
}

/** A list item that starts with a bold label, such as "Aquecimento:". */
export interface Labeled {
  label: string
  text: string
}

export interface TitledList<T> {
  title: string
  items: readonly T[]
}

export interface NamedText {
  name: string
  how: string
}

/** The headings of 9.1 to 9.13. */
export const sections = {
  phases: { title: 'Fases', note: 'datas inclusivas' },
  deloads: { title: 'Semanas leves', note: 'deload' },
  week: { title: 'Semana padrão', note: null },
  workouts: {
    title: 'Treinos',
    note: 'nome igual ao do Hevy · séries de trabalho × reps',
  },
  execution: { title: 'Execução, cargas e cuidados', note: null },
  cardio: { title: 'Cardio', note: null },
  cutMenu: {
    title: 'Cardápio do corte',
    note: '~2.150 kcal · ~195 g de proteína com o whey',
  },
  calorieBlocks: {
    title: 'Blocos de calorias',
    note: 'somar ou tirar, em vez de refazer o cardápio',
  },
  swaps: { title: 'Trocas pra não enjoar', note: null },
  ingredients: { title: 'Meus ingredientes', note: null },
  more: {
    title: 'Hambúrguer, meal prep, comer fora, suplementos, sono e regras',
    note: null,
  },
  weight: { title: 'Peso, regras de ajuste e metas', note: null },
  measuring: { title: 'Como medir e checklist de domingo', note: null },
} satisfies Record<string, Titled>

// 9.1 Fases ------------------------------------------------------------------------------

export type PhaseId = 'prep' | 'cut' | 'maintenance' | 'bulk' | 'holidays'

/** One row of each 9.1 table, "Dieta e ritmo" and "Treino e cardio". */
export interface Phase {
  id: PhaseId
  name: string
  /** Inclusive. Only the Preparação has none ("—"). */
  start: ISODate | null
  /** Inclusive. */
  end: ISODate
  kcal: string
  protein: string
  /** "—" in the brief. */
  fat: string | null
  /** "—" in the brief. */
  carbs: string | null
  pace: string
  menu: string
  training: string
  steps: string
  zone2: string
}

export const phaseTables = { diet: 'Dieta e ritmo', training: 'Treino e cardio' }

export const phases: readonly [Phase, Phase, Phase, Phase, Phase] = [
  {
    id: 'prep',
    name: 'Preparação',
    start: null,
    end: '2027-01-03',
    kcal: 'Como hoje, registrando tudo',
    protein: 'Subir aos poucos até 180 g',
    fat: null,
    carbs: null,
    pace: 'Calibrar: pesar todo dia',
    menu: 'Testar o cardápio do corte em alguns dias',
    training:
      '3–4 treinos por semana com as rotinas novas, 1 série de trabalho a menos por exercício',
    steps: '7 mil',
    zone2: '20 min',
  },
  {
    id: 'cut',
    name: 'Corte',
    start: '2027-01-04',
    end: '2027-03-28',
    kcal: '2.200 kcal',
    protein: '180 g',
    fat: '50–65 g',
    carbs: '~230 g',
    pace: '−0,4 a −0,7 kg por semana',
    menu: 'Cardápio base',
    training: '5 treinos, plano completo',
    steps: '8–10 mil',
    zone2: '30–40 min',
  },
  {
    id: 'maintenance',
    name: 'Manutenção',
    start: '2027-03-29',
    end: '2027-04-25',
    kcal: '~2.500 kcal',
    protein: '170 g',
    fat: '~70 g',
    carbs: '~300 g',
    pace: 'Peso estável (±0,5 kg)',
    menu: 'Base + bloco A',
    training: '5 treinos',
    steps: '8 mil',
    zone2: '30 min',
  },
  {
    id: 'bulk',
    name: 'Bulk limpo',
    start: '2027-04-26',
    end: '2027-12-12',
    kcal: '~2.750 kcal (manutenção + 250)',
    protein: '160 g ou mais',
    fat: '70–85 g',
    carbs: '~350 g',
    pace: '+0,3 a +0,7 kg por mês',
    menu: 'Base + blocos A, B e C (~2.800 kcal)',
    training: '5 treinos',
    steps: '8 mil',
    zone2: '30 min',
  },
  {
    id: 'holidays',
    name: 'Festas',
    start: '2027-12-13',
    end: '2027-12-31',
    kcal: '~2.500 kcal',
    protein: '170 g',
    fat: '~70 g',
    carbs: '~300 g',
    pace: 'Peso estável',
    menu: 'Base + bloco A',
    training: '5 treinos',
    steps: '8 mil',
    zone2: '30 min',
  },
]

// 9.2 Semanas leves ----------------------------------------------------------------------

export interface Deload {
  /** Inclusive. */
  from: ISODate
  /** Inclusive. */
  to: ISODate
  /** Ends in "(data aproximada)" when the date is approximate, as the UI shows it. */
  reason: string
}

export const deloadRule =
  'Metade das séries, mesmas cargas (ou 10% a menos), 3–4 reps sobrando.'

export const deloads: readonly Deload[] = [
  { from: '2027-02-15', to: '2027-02-21', reason: 'Recesso da UBCO' },
  { from: '2027-04-12', to: '2027-04-18', reason: 'Primeira semana de provas' },
  { from: '2027-06-28', to: '2027-07-04', reason: 'Depois de 9 semanas de bulk' },
  {
    from: '2027-09-06',
    to: '2027-09-12',
    reason: 'Primeira semana de aulas (data aproximada)',
  },
  {
    from: '2027-11-08',
    to: '2027-11-14',
    reason: 'Recesso de novembro (data aproximada)',
  },
  {
    from: '2027-12-13',
    to: '2027-12-19',
    reason: 'Provas de dezembro (data aproximada)',
  },
]

// 9.3 Semana padrão ----------------------------------------------------------------------

export type WorkoutId = 'push' | 'pull' | 'legs' | 'upper' | 'lower'

/** The 9.3 cardio types: leve, zona 2, corrida, sábado ao ar livre, livre. */
export type CardioKind = 'light' | 'zone2' | 'run' | 'outdoor' | 'free'

export interface WeekDay {
  day: string
  workout: WorkoutId | null
  cardio: CardioKind
  /** The 9.3 cardio cell. */
  cardioLabel: string
  extra: string | null
}

/** The 9.3 cell of a day without a workout. */
export const REST_DAY = 'descanso'

/** Monday first, like the ISO weekday: the row of weekday w is week[w - 1]. */
export const week: readonly WeekDay[] = [
  {
    day: 'Segunda',
    workout: 'push',
    cardio: 'light',
    cardioLabel: 'leve',
    extra: null,
  },
  {
    day: 'Terça',
    workout: 'pull',
    cardio: 'zone2',
    cardioLabel: 'zona 2',
    extra: null,
  },
  {
    day: 'Quarta',
    workout: 'legs',
    cardio: 'light',
    cardioLabel: 'leve',
    extra: 'meal prep',
  },
  {
    day: 'Quinta',
    workout: 'upper',
    cardio: 'run',
    cardioLabel: 'corrida',
    extra: null,
  },
  { day: 'Sexta', workout: 'lower', cardio: 'light', cardioLabel: 'leve', extra: null },
  {
    day: 'Sábado',
    workout: null,
    cardio: 'outdoor',
    cardioLabel: 'sábado ao ar livre',
    extra: null,
  },
  {
    day: 'Domingo',
    workout: null,
    cardio: 'free',
    cardioLabel: 'livre',
    extra: 'meal prep',
  },
]

// 9.4 Treinos ----------------------------------------------------------------------------

export interface Exercise {
  /** The Hevy name, sometimes followed by a cue after a comma. */
  name: string
  /** Working sets; warm-up and feeder sets don't count. */
  sets: number
  reps: string
}

export interface Workout {
  id: WorkoutId
  name: string
  /** Only the Superior has none (D-14). */
  focus: string | null
  main: string
  exercises: readonly Exercise[]
}

export const workoutNotes = {
  intro: 'Séries de aquecimento e feeder não entram na conta.',
  outro:
    'Front raise e desenvolvimento ficaram de fora de propósito: os supinos já trabalham a frente do ombro e isso poupa o cotovelo.',
}

export const workouts: readonly Workout[] = [
  {
    id: 'push',
    name: 'Push',
    focus: 'peito, ombro, tríceps',
    main: 'supino inclinado',
    exercises: [
      { name: 'Incline Bench Press (Barbell)', sets: 2, reps: '6–10' },
      { name: 'Chest Press (Machine)', sets: 2, reps: '8–12' },
      { name: 'Chest Fly (Machine)', sets: 2, reps: '10–15' },
      { name: 'Lateral Raise (Cable)', sets: 3, reps: '10–15' },
      { name: 'Triceps Rope Pushdown', sets: 2, reps: '10–15' },
      { name: 'Single Arm Triceps Pushdown (Cable)', sets: 2, reps: '10–15' },
    ],
  },
  {
    id: 'pull',
    name: 'Pull',
    focus: 'costas, bíceps',
    main: 'barra fixa',
    exercises: [
      { name: 'Pull Up', sets: 3, reps: 'o máximo (meta: 6–10)' },
      { name: 'Lat Pulldown (Cable)', sets: 2, reps: '8–12' },
      { name: 'Seated Cable Row - V Grip (Cable)', sets: 2, reps: '8–12' },
      { name: 'Rear Delt Reverse Fly (Machine)', sets: 2, reps: '12–15' },
      { name: 'Bicep Curl (Dumbbell)', sets: 2, reps: '8–12' },
      { name: 'Hammer Curl (Cable)', sets: 2, reps: '10–12' },
    ],
  },
  {
    id: 'legs',
    name: 'Pernas',
    focus: 'quadríceps',
    main: 'agachamento',
    exercises: [
      { name: 'Squat (Barbell)', sets: 3, reps: '6–10' },
      { name: 'Leg Press Horizontal (Machine)', sets: 2, reps: '10–15' },
      { name: 'Leg Extension (Machine)', sets: 2, reps: '10–15' },
      { name: 'Seated Leg Curl (Machine)', sets: 3, reps: '8–12' },
      { name: 'Calf Extension (Machine)', sets: 3, reps: '10–15' },
      { name: 'Hip Adduction (Machine)', sets: 2, reps: '12–15 (opcional)' },
    ],
  },
  {
    id: 'upper',
    name: 'Superior',
    focus: null,
    main: 'supino reto',
    exercises: [
      { name: 'Bench Press (Barbell)', sets: 3, reps: '4–6' },
      {
        name: 'Seated Row (Machine) ou Iso-Lateral Row (Machine)',
        sets: 3,
        reps: '6–10',
      },
      { name: 'Reverse Grip Lat Pulldown (Cable)', sets: 2, reps: '8–12' },
      { name: 'Lateral Raise (Dumbbell)', sets: 3, reps: '10–15' },
      { name: 'Seated Incline Curl (Dumbbell)', sets: 2, reps: '8–12' },
      { name: 'Triceps Pushdown', sets: 2, reps: '10–15' },
    ],
  },
  {
    id: 'lower',
    name: 'Inferior',
    focus: 'posterior e glúteo',
    main: 'stiff',
    exercises: [
      { name: 'Romanian Deadlift (Barbell)', sets: 3, reps: '6–10' },
      { name: 'Hip Thrust (Barbell)', sets: 2, reps: '8–12' },
      {
        name: 'Leg Press Horizontal (Machine), pés altos na plataforma',
        sets: 2,
        reps: '10–12',
      },
      { name: 'Seated Leg Curl (Machine)', sets: 2, reps: '10–15' },
      { name: 'Back Extension (Weighted Hyperextension)', sets: 2, reps: '10–15' },
      { name: 'Calf Extension (Machine)', sets: 3, reps: '12–20' },
    ],
  },
]

// 9.5 Execução, cargas e cuidados ----------------------------------------------------------

export type ExecutionItemId = 'warmup' | 'feeder' | 'work' | 'exception' | 'mcgill'

/** An item of "Como fazer as séries"; the id lets the Hoje tab pick the day's warm-up. */
export interface ExecutionItem extends Labeled {
  id: ExecutionItemId
}

export interface StartingLoad {
  exercise: string
  best: string
  start: string
}

export const execution = {
  sets: {
    title: 'Como fazer as séries',
    items: [
      {
        id: 'warmup',
        label: 'Aquecimento:',
        text: '5 min de esteira leve + 2–3 séries subindo a carga no principal (ex.: 50% × 8, 70% × 4, 85% × 2).',
      },
      {
        id: 'feeder',
        label: 'Feeder:',
        text: '1 série leve de 6–8 reps antes das séries de trabalho de cada exercício seguinte.',
      },
      {
        id: 'work',
        label: 'Trabalho:',
        text: 'até a falha ou 1 rep antes em máquinas, cabos e halteres.',
      },
      {
        id: 'exception',
        label: 'Exceção:',
        text: 'supinos, agachamento e stiff param com 1–2 reps sobrando, pra poupar cotovelos e lombar.',
      },
      {
        id: 'mcgill',
        label: 'Quarta e sexta:',
        text: 'antes do principal, 1–2 voltas do "big 3" do McGill: curl-up, prancha lateral (10 s cada lado) e bird dog.',
      },
    ],
  } satisfies TitledList<ExecutionItem>,
  loads: {
    title: 'Cargas de partida (lb)',
    rows: [
      {
        exercise: 'Bench Press (Barbell)',
        best: '220 × 1, em 27 jul',
        start: '155–165 × 4–6',
      },
      {
        exercise: 'Incline Bench Press (Barbell)',
        best: '115 × 9, em 24 nov',
        start: '105–115 × 6–10',
      },
      {
        exercise: 'Squat (Barbell)',
        best: '145 × 8, em 10 nov',
        start: '135–145 × 6–10',
      },
      {
        exercise: 'Romanian Deadlift (Barbell)',
        best: '132 × 10, em 20 jun',
        start: '95–115 × 8–10',
      },
      {
        exercise: 'Pull Up',
        best: 'peso do corpo × 6, em 3 dez',
        start: 'o máximo com boa forma',
      },
      {
        exercise: 'Lat Pulldown (Cable)',
        best: '130 × 10, em 26 nov',
        start: '130 × 8–12',
      },
      {
        exercise: 'Seated Cable Row - V Grip (Cable)',
        best: '160 × 10, em 19 nov',
        start: '160 × 8–12',
      },
      {
        exercise: 'Chest Press (Machine)',
        best: '160 × 7, em 1 dez',
        start: '130–140 × 8–12',
      },
    ] satisfies StartingLoad[],
    note: 'UBCO e YMCA têm máquinas diferentes: compare cargas de máquina só dentro da mesma academia.',
  },
  progression: {
    title: 'Progressão',
    items: [
      {
        label: 'Dupla progressão:',
        text: 'bateu o topo da faixa em todas as séries de trabalho? Suba a carga no treino seguinte (+5 lb nos de tronco, +10 lb nos de perna) e volte pro começo da faixa.',
      },
      {
        label: 'Entrada gradual:',
        text: 'até 3 jan, 3–4 treinos por semana com as rotinas novas e 1 série de trabalho a menos por exercício. A partir de 4 jan, o plano completo.',
      },
      {
        label: 'No corte:',
        text: 'a meta é manter as cargas. Se a força cair mais de 10% por 2 semanas seguidas, o déficit está grande demais ou o sono está curto.',
      },
    ],
  } satisfies TitledList<Labeled>,
  joints: {
    title: 'Cotovelos e lombar',
    items: [
      'Supinos param antes da falha, com os cotovelos a uns 45° do tronco. Se o cotovelo doer num supino, troque na hora pelo Chest Press (Machine) e siga o treino.',
      'Stiff e agachamento nunca até a falha; trave o abdômen antes de cada rep. A hiperextensão de sexta fortalece a lombar.',
      'Dor que desce pra perna, formigamento ou dor que piora durante a série: pare o exercício.',
      'Leve o plano pro fisioterapeuta.',
    ],
  } satisfies TitledList<string>,
  tightWeek: {
    title: 'Semana apertada',
    items: [
      'Só 3 dias? Faça Push, Pull e Pernas.',
      'Pouco tempo? Só os 3 primeiros exercícios de cada treino (~35 min). Treino curto vale mais que treino pulado.',
      'Nunca junte dois treinos no mesmo dia.',
    ],
  } satisfies TitledList<string>,
}

// 9.6 Cardio -----------------------------------------------------------------------------

/** One row of the 9.6 table of session texts. */
export interface CardioType {
  kind: 'light' | 'free' | 'zone2'
  /** The 9.3 type, as in the first column. */
  label: string
  text: string
}

/** One row of "Quinta e sábado ("corrida"), por fase". */
export interface RunRow {
  phase: PhaseId
  /** Last day of the row (inclusive) when the phase is split by date. */
  until: ISODate | null
  label: string
  thursday: string
  saturday: string
}

/** The placeholder in the zone 2 text, filled with the phase's minutes (9.1). */
export const ZONE2_MINUTES = '{minutos da fase}'

export const cardio = {
  intro:
    'Regra geral: nada de cardio entre aulas (fico suado). As sessões são terça, quinta e sábado, de manhã cedo ou à noite, com banho em casa. Zona 2 = conversar em frases completas (~120–140 bpm).',
  types: [
    {
      kind: 'light',
      label: 'leve',
      text: 'Só 10 min de caminhada leve no fim do treino, se quiser. Nada que deixe suado antes da aula.',
    },
    { kind: 'free', label: 'livre', text: 'Dia livre: só os passos.' },
    {
      kind: 'zone2',
      label: 'zona 2',
      text: 'Zona 2 · {minutos da fase}: caminhada inclinada na esteira (8–12%, 5–6 km/h) ou caminhada rápida na rua. De manhã cedo ou à noite, com banho em casa.',
    },
  ] satisfies CardioType[],
  runTitle: 'Quinta e sábado ("corrida"), por fase',
  run: [
    {
      phase: 'prep',
      until: null,
      label: 'Preparação',
      thursday: 'Caminhada rápida, 20–30 min',
      saturday: 'Caminhada rápida, 20–30 min',
    },
    {
      phase: 'cut',
      until: null,
      label: 'Corte',
      thursday: 'Corre-anda, etapa da semana',
      saturday: 'Corre-anda, etapa da semana',
    },
    {
      phase: 'maintenance',
      until: null,
      label: 'Manutenção',
      thursday: '5 km leves',
      saturday: '5 km leves',
    },
    {
      phase: 'bulk',
      until: '2027-05-30',
      label: 'Bulk, até 30 mai',
      thursday: '5 km leves',
      saturday: '5 km, meta de menos de 30 min até 30 mai',
    },
    {
      phase: 'bulk',
      until: '2027-09-30',
      label: 'Bulk, 31 mai a 30 set',
      thursday: '5 km leves',
      saturday: 'Corrida longa, subindo ~10% por semana até 10 km (meta: 30 set)',
    },
    {
      phase: 'bulk',
      until: null,
      label: 'Bulk, depois de 30 set',
      thursday: '5 km leves',
      saturday: 'Corrida longa, 8–10 km',
    },
    {
      phase: 'holidays',
      until: null,
      label: 'Festas',
      thursday: 'Corrida leve, 5 km',
      saturday: 'Corrida leve, 5 km',
    },
  ] satisfies RunRow[],
  /** Added after the Thursday session text. */
  thursdayAddition: 'De manhã cedo ou à noite.',
  /** Added after the Saturday session text. */
  saturdayAddition: 'Ao ar livre se der; esteira se tiver gelo.',
  runWalk: {
    title: 'Corre-anda',
    note: '2 semanas por etapa a partir de 2027-01-04; devagar o bastante pra conseguir falar; se a etapa estiver fácil, pode pular; se estiver pesada, repita a semana',
    /** Step n is steps[n - 1]. */
    steps: [
      '8 × (1 min correndo + 1,5 min andando)',
      '6 × (2 min correndo + 1 min andando)',
      '5 × (3 min correndo + 1 min andando)',
      '3 × (6 min correndo + 1 min andando)',
      '2 × (12 min correndo + 1 min andando)',
      '30–35 min sem parar (≈ 5 km)',
    ],
    notes: [
      {
        label: 'Intervalos:',
        text: 'ficam pra depois dos primeiros 5 km; até lá, o corre-anda já faz esse papel.',
      },
      {
        label: 'Metas:',
        text: '5 km sem parar até 31 mar; 5 km em menos de 30 min até 30 mai; 10 km até 30 set. Com 10 km confortáveis no outono, a meia maratona fica a umas 12 semanas de treino.',
      },
    ] satisfies Labeled[],
  },
  cold: {
    title: 'Frio e equipamento',
    items: [
      'No inverno, a esteira da academia resolve zona 2 e corre-anda; só fuja do horário entre aulas.',
      'Na rua, no frio: 3 camadas (uma que seca rápido, um fleece e um corta-vento), gorro e luvas. Com gelo na calçada, vá pra esteira.',
      'De abril em diante, a corrida vai pra rua: o Mission Creek Greenway é plano e bom pra isso.',
      'Se o vestiário da academia tiver chuveiro, um banho rápido também libera cardio entre aulas.',
    ],
  } satisfies TitledList<string>,
  care: {
    title: 'Cuidados',
    items: [
      'Aumente o volume de corrida aos poucos, cerca de 10% por semana, pra evitar canelite.',
      'Pare na hora e procure atendimento se sentir dor ou aperto no peito, tontura ou falta de ar fora do normal.',
    ],
  } satisfies TitledList<string>,
}

// 9.7 Cardápio do corte ------------------------------------------------------------------

/** The DayLog.meals keys. */
export type MealId = 'breakfast' | 'lunch' | 'snack' | 'dinner'

export interface SnackOption {
  text: string
  /** The "·" parts after the text: kcal and protein. */
  tags: readonly string[]
}

export interface Meal {
  id: MealId
  name: string
  /** The "·" parts after the name, such as time, kcal and protein. */
  tags: readonly string[]
  items: readonly string[]
  /** Only the snack has options, and a note after them. */
  options: readonly SnackOption[]
  note: string | null
}

export const cutMenu: { intro: string; meals: readonly Meal[] } = {
  intro:
    'Três refeições grandes + um lanche. Só almoço e jantar são cozinhados, e saem prontos do meal prep.',
  meals: [
    {
      id: 'breakfast',
      name: 'Café da manhã',
      tags: ['5 min, sem fogão', '~510 kcal', '45 g de proteína'],
      items: [
        '2 fatias de pão integral',
        '100 g de peito de peru fatiado',
        '175 g de iogurte grego natural 0%',
        '1 banana ou outra fruta',
        '1 colher de chá de margarina light (opcional)',
      ],
      options: [],
      note: null,
    },
    {
      id: 'lunch',
      name: 'Almoço',
      tags: ['o pratão', '~860 kcal', '60 g'],
      items: [
        '200 g de arroz cozido',
        '150 g de feijão (1 concha cheia)',
        // "(seção 9.10)" in the brief: the app doesn't number its sections (D-36).
        '200 g de carne moída extra magra (peso cru), ou 150 g da lean, ou 130 g da medium (veja Meus ingredientes)',
        '200 g de brócolis (congelado serve)',
        '1 colher de chá de óleo no preparo',
      ],
      options: [],
      note: null,
    },
    {
      id: 'snack',
      name: 'Lanche',
      tags: ['escolha 1'],
      items: [],
      options: [
        { text: 'Whey isolado (30 g) com água', tags: ['~120 kcal', '25 g'] },
        {
          text: '175 g de iogurte grego 0% + 30 g de granola',
          tags: ['~235 kcal', '21 g'],
        },
        {
          text: 'Chia overnight: 15 g de chia + 250 ml de leite desnatado + meia dose de whey',
          tags: ['~225 kcal', '23 g'],
        },
        { text: 'Dia corrido: barrinha Grenade', tags: ['~220 kcal', '20 g'] },
      ],
      note: 'Com qualquer opção além do whey, o dia fica em ~2.250–2.270 kcal, ainda dentro da meta.',
    },
    {
      id: 'dinner',
      name: 'Jantar',
      tags: ['air fryer', '~665 kcal', '65 g'],
      items: [
        '250 g de peito de frango em cubos (peso cru), com sal, alho, páprica e limão: 200 °C por 12–15 min, virando na metade',
        '300 g de batata em cubos (crua) + 1 colher de chá de azeite: 200 °C por ~20 min. Ou 150 g da batata McCain: mesmas ~260 kcal, mas metade da comida no prato',
        '150 g de legumes congelados ou salada',
        '1 colher de sopa de ketchup',
      ],
      options: [],
      note: null,
    },
  ],
}

// 9.8 Blocos de calorias -----------------------------------------------------------------

export type BlockId = 'A' | 'B' | 'C'

export interface CalorieBlock {
  id: BlockId
  name: string
  what: string
  kcal: number
}

export const calorieBlocks: {
  blocks: readonly CalorieBlock[]
  byPhase: readonly Labeled[]
} = {
  blocks: [
    {
      id: 'A',
      name: 'Shake turbinado',
      what: 'whey + 300 ml de leite 1% + 1 banana + 40 g de aveia',
      kcal: 385,
    },
    {
      id: 'B',
      name: 'Mais arroz',
      what: '+100 g de arroz cozido no almoço',
      kcal: 130,
    },
    { id: 'C', name: 'Ovos', what: '+2 ovos mexidos no café', kcal: 145 },
  ],
  byPhase: [
    {
      label: 'Corte:',
      text: 'cardápio base. Pra descer, tire metade do arroz (−130) ou troque a batata por mais legume (−150).',
    },
    {
      label: 'Manutenção e Festas:',
      text: 'base + A (~2.540 kcal), ajustando até o peso estabilizar.',
    },
    {
      label: 'Bulk:',
      text: 'base + A + B + C (~2.800 kcal). Repita o B ou o C quando o peso parar de subir por 4 semanas.',
    },
  ],
}

// 9.9 Trocas pra não enjoar --------------------------------------------------------------

export const swaps: readonly { instead: string; use: string }[] = [
  {
    instead: '250 g de frango (cru)',
    use: '250 g de lombo suíno · 300 g de camarão · 2 latas de atum em água · 180 g de frango assado sem pele',
  },
  {
    instead: '200 g de carne moída (crua)',
    use: '200 g de alcatra (sirloin) · 200 g de peru moído magro · 250 g de frango',
  },
  {
    instead: '200 g de arroz (cozido)',
    use: '330 g de batata crua · 180 g de macarrão cozido · 70 g de aveia · 1 tortilla grande',
  },
  {
    instead: 'Brócolis',
    use: 'qualquer legume congelado, vagem, salada pronta, pepino e tomate',
  },
  {
    instead: 'Molhos',
    use: 'mostarda, molho de pimenta, shoyu, salsa, iogurte grego com alho e limão; ketchup até 1 colher de sopa',
  },
]

// 9.10 Meus ingredientes -----------------------------------------------------------------

export const ingredients: readonly NamedText[] = [
  {
    name: 'Carne moída halal da Costco',
    how: 'Veja no rótulo se é lean (até 17% de gordura) ou medium (até 23%). Lean: 150 g crua no lugar dos 200 g da extra magra. Medium: 130 g, escorrendo a gordura da panela; na próxima compra, prefira a lean.',
  },
  {
    name: 'Feijão Heinz em molho de tomate',
    how: 'Serve. O molho leva açúcar e sal, então escorra e passe na água. Feijão preto ou carioca em lata, só com água e sal, é um pouco melhor.',
  },
  {
    name: 'Batata McCain em cubos',
    how: 'Vem com óleo (7 g de gordura a cada 85 g): 150 g têm as calorias de 300 g de batata crua com 1 colher de chá de azeite. A fresca enche o dobro do prato.',
  },
  { name: 'Chia', how: '~5 kcal por grama: 15 g por lanche, em vez de 2 porções.' },
  { name: 'Granola', how: '~4,5 kcal por grama: até 30 g, pesada.' },
  {
    name: 'Frutas',
    how: 'Até 2 extras por dia no corte, registradas no app: maçã ~95 kcal, banana ~105 kcal. A maçã mata mais fome por caloria.',
  },
]

// 9.11 Hambúrguer, meal prep, comer fora, suplementos, sono e regras ----------------------

export const burger = {
  title: 'Hambúrguer caseiro',
  note: 'cabe 2–3x por semana, no lugar do jantar de frango',
  items: [
    '150 g de carne lean crua por hambúrguer, com sal, pimenta e alho. Molde no meal prep e congele separados por papel-manteiga.',
    'Air fryer a 200 °C por 10–12 min, virando na metade, até 71 °C por dentro.',
    'Pão integral, 1 fatia de queijo light, alface, tomate, cebola, mostarda e 1 colher de ketchup.',
    'Com 200 g de batata na air fryer e salada: ~750 kcal e ~40 g de proteína. Nesses dias, use o whey no lanche pra fechar a proteína.',
  ],
}

export const mealPrep = {
  title: 'Meal prep',
  note: 'domingo e quarta, ~1 hora cada.',
  intro:
    'Cada rodada rende 4 almoços e 4 jantares. Monte as marmitas pesando na balança; comida pronta dura 3–4 dias na geladeira, o resto vai pro congelador.',
  items: [
    { label: 'Arroz:', text: '1½ xícara crua (≈ 4 porções de 200 g).' },
    {
      label: 'Feijão:',
      text: '2 latas de 540 ml escorridas e refogadas com alho e cebola, ou uma panela de pressão cheia, congelando o excesso.',
    },
    {
      label: 'Carne:',
      text: '800 g de carne moída extra magra (ou 600 g da lean) refogada com cebola, alho e tomate.',
    },
    {
      label: 'Frango:',
      text: '1 kg de peito em cubos, temperado, na air fryer em 2–3 levas (ou forno a 220 °C por 20–25 min).',
    },
    {
      label: 'Legumes:',
      text: 'sacos de congelados, direto no micro-ondas na hora (4–5 min).',
    },
    {
      label: 'Batata:',
      text: 'corte na hora e leve à air fryer enquanto o frango esquenta.',
    },
    {
      label: 'Plano B',
      text: 'pra dia sem marmita: frango assado de mercado sem pele + arroz de micro-ondas + legumes congelados.',
    },
    {
      label: 'Compra base da semana:',
      text: '~1,8 kg de peito de frango, ~1,4 kg de carne moída extra magra, 700 g de peito de peru, 2 potes de 750 g de iogurte grego 0%, whey isolado, arroz, 4 latas de feijão, saco de batatas, pão integral, bananas, brócolis e legumes congelados, alho, cebola, páprica, limão.',
    },
  ] satisfies Labeled[],
}

export const eatingOut: TitledList<string> = {
  title: 'Comer fora e fim de semana',
  items: [
    '1 refeição livre por semana no corte e 2 no bulk: uma refeição, não o dia inteiro.',
    'Doce que aparecer entra na conta do dia, sem culpa e sem compensar no dia seguinte.',
  ],
}

export const supplements = {
  title: 'Suplementos',
  rows: [
    {
      name: 'Creatina monohidratada',
      how: '3–5 g todo dia, inclusive no descanso, em qualquer horário. Ela segura água no músculo e mexe na bioimpedância: não pare antes das medições.',
    },
    {
      name: 'Whey isolado',
      how: '1–2 doses por dia, quando a comida não fechar a proteína.',
    },
    {
      name: 'Multivitamínico',
      how: 'Continue. Confira a vitamina D no rótulo: de outubro a março o sol do Canadá quase não produz vitamina D na pele; pergunte ao médico ou farmacêutico se precisa de mais.',
    },
    {
      name: 'Cafeína (opcional)',
      how: '1 café antes do treino, longe das 8 horas antes de dormir.',
    },
  ] satisfies NamedText[],
  note: 'BCAA, termogênico e pré-treino caro não fazem falta.',
}

export const sleep: TitledList<string> = {
  title: 'Sono',
  items: [
    '7–9 horas, com horário parecido todo dia.',
    'No corte, dormir pouco aumenta a fome e faz perder mais músculo junto com a gordura.',
  ],
}

export const practicalRules: TitledList<string> = {
  title: 'Regras práticas',
  items: [
    'Uma porção grande de proteína em toda refeição.',
    'Prato grande com pouca caloria por garfada: legume, arroz e batata no lugar de empanado e frito.',
    'Cozinhar só 2x por semana; nos outros dias é só montar a marmita.',
    'Um dia ruim não muda nada; quem manda é a média da semana.',
    'Óleo, margarina, molhos e bebidas com açúcar entram na conta: meça.',
  ],
}

// 9.12 Peso, regras de ajuste e metas ----------------------------------------------------

export interface PlanPoint {
  date: ISODate
  /** Weekly average. */
  kg: number
}

export const planWeights: {
  title: string
  note: string
  points: readonly PlanPoint[]
  footnote: string
} = {
  title: 'Peso do plano',
  note: 'média semanal, kg; interpolar entre os pontos',
  points: [
    { date: '2027-01-04', kg: 78 },
    { date: '2027-01-18', kg: 77 },
    { date: '2027-02-01', kg: 76.2 },
    { date: '2027-03-01', kg: 74.6 },
    { date: '2027-03-29', kg: 73 },
    { date: '2027-04-26', kg: 73.6 },
    { date: '2027-05-31', kg: 74.2 },
    { date: '2027-07-05', kg: 74.8 },
    { date: '2027-08-02', kg: 75.2 },
    { date: '2027-09-06', kg: 75.8 },
    { date: '2027-10-04', kg: 76.3 },
    { date: '2027-11-01', kg: 76.8 },
    { date: '2027-12-13', kg: 77.5 },
    { date: '2027-12-31', kg: 77.5 },
  ],
  footnote:
    'Os números partem da minha estimativa de ~78 kg em dezembro de 2026 (em agosto, a bioimpedância deu 83,1 kg). O ponto de partida real é a média da primeira semana de janeiro.',
}

export const adjustmentRules = {
  title: 'Regras de ajuste',
  note: 'a cada 2 semanas, comparando médias semanais; nas 2 primeiras semanas do corte o peso cai mais rápido por água e glicogênio, então não reaja a elas',
  rows: [
    { situation: 'Corte: perdendo 0,4–0,7 kg por semana', action: 'Manter' },
    {
      situation: 'Corte: menos de 0,25 kg por semana, 2 semanas seguidas',
      action: '−150 kcal (meio arroz a menos) ou +2 mil passos',
    },
    {
      situation: 'Corte: mais de 1 kg por semana, depois das 2 primeiras',
      action: '+150 kcal',
    },
    {
      situation: 'Corte: fome forte, sono ruim e força caindo',
      action: '1 semana em manutenção',
    },
    { situation: 'Bulk: ganhando 0,3–0,7 kg por mês', action: 'Manter' },
    { situation: 'Bulk: menos de 0,3 kg em 4 semanas', action: '+1 bloco de calorias' },
    { situation: 'Bulk: mais de 1 kg em 4 semanas', action: '−1 bloco de calorias' },
  ],
}

export const endOfCut: Labeled = {
  label: 'Quando encerrar o corte:',
  text: 'em 28 de março, ou antes se a média chegar a ~73 kg (~15% na balança) com a cintura parada. Se em março ainda estiver longe, faça as 4 semanas de manutenção mesmo assim e decida depois: mais 4–6 semanas de corte ou bulk.',
}

export const keyDates: TitledList<Labeled> = {
  title: 'Datas-chave',
  items: [
    {
      label: '4 jan:',
      text: 'começa o corte; medição completa (peso, gordura, cintura e fotos).',
    },
    { label: '28 mar:', text: 'fim do corte e medição completa.' },
    {
      label: '29 mar–25 abr:',
      text: 'manutenção (cardápio + bloco A) no fim das aulas e nas provas (12–23 abr).',
    },
    { label: '26 abr:', text: 'começa o bulk (cardápio + blocos A, B e C).' },
    { label: '13 dez:', text: 'fim do bulk, medição completa e festas em manutenção.' },
  ],
}

export const goals: TitledList<Labeled> = {
  title: 'Metas de 2027',
  items: [
    {
      label: 'Fim do corte (28 mar):',
      text: '~73 kg e ~15% de gordura, com as cargas do Hevy mantidas.',
    },
    {
      label: 'Fim do ano:',
      text: '~77–78 kg e ~16–17% de gordura, com recordes nos básicos.',
    },
    {
      label: 'Cardio:',
      text: '5 km sem parar até 31 mar e 10 km até 30 set, base pra meia maratona.',
    },
    { label: 'Dieta no corte:', text: '2.200 kcal e 180 g de proteína por dia.' },
  ],
}

// 9.13 Como medir e checklist de domingo -------------------------------------------------

export const howToMeasure: TitledList<Labeled> = {
  title: 'Como medir',
  items: [
    {
      label: 'Peso:',
      text: 'todo dia ao acordar, depois do banheiro e antes de comer ou beber. O peso diário oscila 0,5–1,5 kg com água, sal e carboidrato; por isso vale a média da semana.',
    },
    {
      label: 'Gordura na balança:',
      text: 'medida junto com o peso, mas compare só a média de um mês com a do outro.',
    },
    {
      label: 'Cintura:',
      text: 'fita métrica na altura do umbigo, a cada 2 semanas, de manhã e relaxado. Meta de saúde: abaixo de 90 cm (metade da altura).',
    },
    {
      label: 'Fotos:',
      text: 'a cada 4 semanas, mesma luz e mesmos ângulos (frente, lado, costas).',
    },
    {
      label: 'Comida:',
      text: 'pese na balança de cozinha e registre no Cronometer (grátis) ou no MacroFactor (pago). Salve as refeições fixas e o registro leva 1 minuto.',
    },
    {
      label: 'Força:',
      text: 'cargas e RPE dos básicos no Hevy; marque as séries até a falha como "failure".',
    },
  ],
}

export const sundayChecklist = {
  title: 'Checklist de domingo',
  note: '10 min',
  items: [
    'Média de peso da semana anotada',
    'Cintura medida (a cada 2 semanas)',
    'Treinos e cardios da semana conferidos no Hevy',
    'Média de passos',
    'Ajuste de calorias, se a tabela pedir',
    'Compras e meal prep feitos',
  ],
}
