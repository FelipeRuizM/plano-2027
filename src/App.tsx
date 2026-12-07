import { useEffect } from 'react'
import { StorageNotice } from './components/StorageNotice'
import { TabBar } from './components/TabBar'
import { DietScreen } from './screens/diet/DietScreen'
import { ProgressScreen } from './screens/progress/ProgressScreen'
import { TodayScreen } from './screens/today/TodayScreen'
import { TrainingScreen } from './screens/training/TrainingScreen'
import { WeekScreen } from './screens/week/WeekScreen'
import { StoreProvider } from './state/StoreProvider'
import { useTab } from './state/useTab'
import { useToday } from './state/useToday'

/** The shell: one centered column, the tab in the hash and the tab bar (CLAUDE.md §3). */
export function App() {
  const tab = useTab()
  const today = useToday()

  // Every tab opens at its top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab])

  return (
    <StoreProvider>
      <div className="mx-auto max-w-[560px] px-5 pt-[calc(env(safe-area-inset-top)_+_1rem)] pb-[calc(env(safe-area-inset-bottom)_+_5.5rem)]">
        <StorageNotice />
        <main>
          {tab === 'hoje' && <TodayScreen today={today} />}
          {tab === 'semana' && <WeekScreen today={today} />}
          {tab === 'dieta' && <DietScreen today={today} />}
          {tab === 'treinos' && <TrainingScreen today={today} />}
          {tab === 'progresso' && <ProgressScreen today={today} />}
        </main>
      </div>
      <TabBar active={tab} />
    </StoreProvider>
  )
}
