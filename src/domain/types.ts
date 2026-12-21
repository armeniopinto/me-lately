import type { Day } from './dates'

/** Product-defined impact scale, version 1. Not a validated clinical instrument. */
export type Impact = 0 | 1 | 2 | 3
export const IMPACTS: readonly Impact[] = [0, 1, 2, 3]
export const SCALE_VERSION = 1

export function isImpact(v: unknown): v is Impact {
  return v === 0 || v === 1 || v === 2 || v === 3
}

/** A saved day. A missing key in `ratings` means unanswered. */
export interface DayRecord {
  readonly day: Day
  readonly timeZone: string
  readonly scaleVersion: number
  readonly ratings: Readonly<Record<string, Impact>>
  readonly revision: number
  readonly createdAt: string // UTC ISO
  readonly updatedAt: string // UTC ISO
}

export interface DayDraft {
  readonly day: Day
  readonly ratings: Readonly<Record<string, Impact>>
}

export interface Counts {
  /** D: local calendar days in the range */
  readonly days: number
  /** N: distinct dates with an explicit rating, including None */
  readonly rated: number
  /** A: rated dates with A little, Some or A lot */
  readonly affected: number
  /** H: rated dates with Some or A lot */
  readonly someOrALot: number
}

export interface Question {
  readonly id: string
  readonly text: string
}

export interface Agenda {
  readonly concern: string
  readonly questions: readonly Question[]
}

export interface Experience {
  readonly id: string
  readonly label: string
  readonly short: string
  readonly lower: string
  readonly hint?: string
  readonly starter?: boolean
  readonly sensitive?: boolean
}
