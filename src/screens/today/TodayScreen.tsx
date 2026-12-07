import { useState } from 'react'
import type { ISODate } from '../../lib/dates'
import { CardioSection } from './CardioSection'
import { DayHeader } from './DayHeader'
import { FoodSection } from './FoodSection'
import { StepsSection } from './StepsSection'
import { WeightSection } from './WeightSection'
import { WorkoutSection } from './WorkoutSection'

/** The Hoje tab: what to do on a day, today by default (CLAUDE.md §6). */
export function TodayScreen({ today }: { today: ISODate }) {
  // null follows today, also when it turns midnight.
  const [picked, setPicked] = useState<ISODate | null>(null)
  const date = picked ?? today
  const day = { date, readOnly: date > today }

  return (
    <>
      <DayHeader
        date={date}
        today={today}
        onPick={(next) => setPicked(next === today ? null : next)}
      />
      <WorkoutSection {...day} />
      <CardioSection {...day} />
      <FoodSection {...day} />
      <StepsSection {...day} />
      {/* A new day starts with an empty field. */}
      <WeightSection key={date} {...day} />
    </>
  )
}
