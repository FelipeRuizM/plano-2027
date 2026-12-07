import { TABS } from '../lib/tabs'
import type { TabId } from '../lib/tabs'

/** The 5 tabs, text only, fixed at the bottom above the home indicator (CLAUDE.md §3). */
export function TabBar({ active }: { active: TabId }) {
  return (
    <nav
      aria-label="Abas"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-rule bg-ground pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-[560px] px-1">
        {TABS.map((tab) => {
          const current = tab.id === active
          return (
            <li key={tab.id} className="min-w-0 flex-1">
              <a
                href={`#${tab.id}`}
                aria-current={current ? 'page' : undefined}
                className={`flex h-14 items-center justify-center font-mono text-label tracking-[0.06em] uppercase ${current ? 'font-medium text-accent' : 'text-ink-2'}`}
              >
                {tab.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
