// Calendar-day arithmetic on local diary dates ("YYYY-MM-DD").
// Diary dates are labels, not instants: we never derive them from UTC midnight.
// Arithmetic uses Date.UTC purely as a calendar, so DST never shifts a day.

export type Day = string
export type Range = { readonly start: Day; readonly end: Day } // inclusive

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const MS_PER_DAY = 86_400_000

function parts(day: Day): [number, number, number] {
  const m = DAY_RE.exec(day)
  if (!m) throw new Error(`Invalid day: ${day}`)
  return [Number(m[1]), Number(m[2]), Number(m[3])]
}

function fromUtc(d: Date): Day {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

export function isDay(value: unknown): value is Day {
  if (typeof value !== 'string') return false
  const m = DAY_RE.exec(value)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const date = new Date(Date.UTC(y, mo - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d
}

export function addDays(day: Day, n: number): Day {
  const [y, m, d] = parts(day)
  return fromUtc(new Date(Date.UTC(y, m - 1, d + n)))
}

/** Whole days from a to b (b - a). */
export function diffDays(a: Day, b: Day): number {
  const [ay, am, ad] = parts(a)
  const [by, bm, bd] = parts(b)
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / MS_PER_DAY)
}

export function rangeLength(r: Range): number {
  return diffDays(r.start, r.end) + 1
}

export function rangeDays(r: Range): Day[] {
  const out: Day[] = []
  const n = rangeLength(r)
  for (let i = 0; i < n; i++) out.push(addDays(r.start, i))
  return out
}

export function inRange(day: Day, r: Range): boolean {
  return day >= r.start && day <= r.end
}

/** The last n local calendar days through `end`, inclusive. */
export function lastDays(end: Day, n: number): Range {
  return { start: addDays(end, -(n - 1)), end }
}

/** Today's local date on this device. The clock is injectable for tests. */
export function localToday(now: Date = new Date()): Day {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function currentTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown'
  } catch {
    return 'unknown'
  }
}

function utcDate(day: Day): Date {
  const [y, m, d] = parts(day)
  return new Date(Date.UTC(y, m - 1, d))
}

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' })
const F_WEEKDAY_LONG = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
const F_DAY_MONTH = fmt({ day: 'numeric', month: 'long' })
const F_DAY_MONTH_YEAR = fmt({ day: 'numeric', month: 'long', year: 'numeric' })
const F_WEEKDAY_SHORT = fmt({ weekday: 'short' })
const F_WEEKDAY_NARROW = fmt({ weekday: 'narrow' })

/** "Sunday 14 June" */
export const formatWeekday = (day: Day) => F_WEEKDAY_LONG.format(utcDate(day)).replace(',', '')
/** "14 June" */
export const formatDayMonth = (day: Day) => F_DAY_MONTH.format(utcDate(day))
/** "14 June 2026" */
export const formatFull = (day: Day) => F_DAY_MONTH_YEAR.format(utcDate(day))
/** "Sun" */
export const formatWeekdayShort = (day: Day) => F_WEEKDAY_SHORT.format(utcDate(day))
/** "S" */
export const formatWeekdayNarrow = (day: Day) => F_WEEKDAY_NARROW.format(utcDate(day))
export const dayOfMonth = (day: Day) => parts(day)[2]
/** 0 = Monday ... 6 = Sunday */
export const weekdayIndex = (day: Day) => (utcDate(day).getUTCDay() + 6) % 7

/** "8–14 June 2026", "29 May – 4 June 2026", "28 December 2026 – 3 January 2027" */
export function formatRange(r: Range): string {
  const [sy, sm] = parts(r.start)
  const [ey, em] = parts(r.end)
  if (r.start === r.end) return formatFull(r.start)
  if (sy !== ey) return `${formatFull(r.start)} – ${formatFull(r.end)}`
  if (sm !== em) return `${formatDayMonth(r.start)} – ${formatFull(r.end)}`
  return `${parts(r.start)[2]}–${formatFull(r.end)}`
}
