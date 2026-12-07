/** The 5 tabs and the hash that picks one (CLAUDE.md §2). */

export const TABS = [
  { id: 'hoje', label: 'Hoje' },
  { id: 'semana', label: 'Semana' },
  { id: 'dieta', label: 'Dieta' },
  { id: 'treinos', label: 'Treinos' },
  { id: 'progresso', label: 'Progresso' },
] as const

export type TabId = (typeof TABS)[number]['id']

/** The tab of a location hash; Hoje when it names none. */
export function tabFromHash(hash: string): TabId {
  const id = hash.replace(/^#/, '')
  return TABS.find((tab) => tab.id === id)?.id ?? 'hoje'
}
