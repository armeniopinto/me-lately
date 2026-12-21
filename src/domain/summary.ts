// Calculation contract (guide section 5). Pure and deterministic.
// Version this module if a rule changes, so old reports stay explainable.
export const CALCULATION_VERSION = 1

import { type Day, type Range, addDays, inRange, lastDays, rangeDays, rangeLength } from './dates'
import type { Counts, DayRecord, Impact } from './types'

/** Ratings for one experience within a range, keyed by day. Later rows for the same day win. */
export function ratingsFor(rows: readonly DayRecord[], id: string, range: Range): Map<Day, Impact> {
  const out = new Map<Day, Impact>()
  for (const row of rows) {
    if (!inRange(row.day, range)) continue
    const v = row.ratings[id]
    if (v !== undefined) out.set(row.day, v)
  }
  return out
}

export function summarise(rows: readonly DayRecord[], id: string, range: Range): Counts {
  const seen = ratingsFor(rows, id, range)
  let affected = 0
  let someOrALot = 0
  for (const v of seen.values()) {
    if (v >= 1) affected++
    if (v >= 2) someOrALot++
  }
  return { days: rangeLength(range), rated: seen.size, affected, someOrALot }
}

/** One entry per calendar day in the range; null = not rated. */
export function dayByDay(rows: readonly DayRecord[], id: string, range: Range): { day: Day; value: Impact | null }[] {
  const seen = ratingsFor(rows, id, range)
  return rangeDays(range).map(day => ({ day, value: seen.get(day) ?? null }))
}

export interface Window {
  readonly range: Range
  readonly counts: Counts
  readonly ongoing: boolean
}

export interface Comparison {
  readonly current: Window
  readonly previous: Window
  readonly show: boolean
  /** Minimum rated days needed in each window */
  readonly needed: number
}

/** Provisional threshold: at least five ratings and at least half the days, rounded up. */
export function comparisonThreshold(length: number): number {
  return Math.max(5, Math.ceil(length / 2))
}

/**
 * Consecutive, non-overlapping windows of the same length.
 * The current window ends today and is labelled ongoing.
 */
export function compare(rows: readonly DayRecord[], id: string, today: Day, length: number): Comparison {
  const currentRange = lastDays(today, length)
  const previousRange = lastDays(addDays(currentRange.start, -1), length)
  const current = summarise(rows, id, currentRange)
  const previous = summarise(rows, id, previousRange)
  const needed = comparisonThreshold(length)
  return {
    current: { range: currentRange, counts: current, ongoing: true },
    previous: { range: previousRange, counts: previous, ongoing: false },
    show: current.rated >= needed && previous.rated >= needed,
    needed,
  }
}
