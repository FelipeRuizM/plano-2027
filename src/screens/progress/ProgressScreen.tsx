import { Label } from '../../components/Label'
import { TabHeader } from '../../components/TabHeader'
import type { ISODate } from '../../lib/dates'
import { APP_VERSION } from '../../version'
import { BackupSection } from './BackupSection'
import { ChartSection } from './ChartSection'
import { PlanSections } from './PlanSections'
import { RecentSection } from './RecentSection'
import { RecordSection } from './RecordSection'
import { WeekSection } from './WeekSection'

/**
 * The Progresso tab (CLAUDE.md §6, D-41): this week against the plan, the year's chart,
 * logging and the latest weigh-ins, then 9.12 and 9.13, the backup and the version.
 */
export function ProgressScreen({ today }: { today: ISODate }) {
  return (
    <>
      <TabHeader title="Progresso" today={today} />
      <WeekSection today={today} />
      <ChartSection today={today} />
      <RecordSection today={today} />
      <RecentSection today={today} />
      <PlanSections />
      <BackupSection today={today} />
      <footer className="border-t border-rule pt-4">
        <Label as="p">
          Plano 2027 · <span className="normal-case">v{APP_VERSION}</span>
        </Label>
      </footer>
    </>
  )
}
