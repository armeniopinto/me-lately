// Golden fixture from the guide, section 5. Entirely fictional.
import type { DayRecord, Impact } from '../src/domain/types'

export function rec(day: string, ratings: Record<string, Impact>): DayRecord {
  return { day, timeZone: 'Europe/London', scaleVersion: 1, ratings, revision: 1, createdAt: '', updatedAt: '' }
}

// 8-14 June 2026. "—" = unrated. 13 June has no entry.
export const golden: DayRecord[] = [
  rec('2026-06-08', { sleep: 3, concentration: 2 }),
  rec('2026-06-09', { sleep: 2 }),
  rec('2026-06-10', { concentration: 0 }),
  rec('2026-06-11', { sleep: 0, concentration: 1 }),
  rec('2026-06-12', { sleep: 1 }),
  rec('2026-06-14', { sleep: 2, concentration: 2 }),
]

// Previous week: five sleep ratings 0, 0, 1, 2, 1 and a complete concentration week.
export const previousWeek: DayRecord[] = [
  rec('2026-06-01', { sleep: 0, concentration: 1 }),
  rec('2026-06-02', { sleep: 0, concentration: 1 }),
  rec('2026-06-03', { concentration: 2 }),
  rec('2026-06-04', { sleep: 1, concentration: 0 }),
  rec('2026-06-05', { sleep: 2, concentration: 1 }),
  rec('2026-06-06', { concentration: 3 }),
  rec('2026-06-07', { sleep: 1, concentration: 1 }),
]

export const TODAY = '2026-06-14'
export const WEEK = { start: '2026-06-08', end: '2026-06-14' }
