// Sentences built from counts. Numbers come from code, never from a model.
import { type Day, formatDayMonth } from './dates'
import type { Counts, Experience, Impact } from './types'

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

/** Spelled out at the start of a sentence (up to ten), digits elsewhere. */
export function startNumber(n: number): string {
  return WORDS[n] ?? String(n)
}

export function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many
}

export type LevelLabel = (v: Impact) => string

/** Second-person lines for the Patterns screen. */
export function describeForYou(
  c: Counts,
  e: Experience,
  label: LevelLabel,
  single?: { day: Day; value: Impact },
): string[] {
  if (c.rated === 0) return [`No ${e.lower} ratings in this period.`]
  if (c.rated === 1 && single) {
    return [`You rated ${e.lower} once in this period: ${label(single.value)} on ${formatDayMonth(single.day)}.`]
  }
  return [
    `${e.short} affected you on ${c.affected} of the ${c.rated} days you rated it.`,
    `You chose Some or A lot on ${c.someOrALot} ${plural(c.someOrALot, 'day', 'days')}.`,
  ]
}

export function coverageLine(c: Counts): string {
  return `Rated on ${c.rated} of ${c.days} ${plural(c.days, 'day', 'days')}.`
}

/** First-person lines for the appointment summary. */
export function describeForReport(
  c: Counts,
  e: Experience,
  label: LevelLabel,
  single?: { day: Day; value: Impact },
): string[] {
  if (c.rated === 0) return [`I didn't rate ${e.lower} in this period.`]
  const unrated = c.days - c.rated
  const unratedLine =
    unrated === 0 ? 'I rated every day.' : `${startNumber(unrated)} ${plural(unrated, 'day was', 'days were')} unrated.`
  if (c.rated === 1 && single) {
    return [`I rated ${e.lower} once: ${label(single.value)} on ${formatDayMonth(single.day)}.`, unratedLine]
  }
  return [
    `${e.short} affected me on ${c.affected} of ${c.rated} rated days. I chose Some or A lot on ${c.someOrALot}.`,
    unratedLine,
  ]
}
