// Report projection (guide section 6).
// The report is an immutable object holding ONLY selected values.
// Screens render from this object; they never read the diary themselves.
import { type Day, type Range, formatFull, formatRange } from './dates'
import { ratingsFor, summarise } from './summary'
import type { Agenda, Counts, DayRecord, Experience } from './types'
import { type LevelLabel, describeForReport } from './words'

export interface Snapshot {
  readonly rows: readonly DayRecord[]
  readonly agenda: Agenda
  readonly revision: string
}

export interface Selection {
  readonly range: Range
  readonly experienceIds: readonly string[]
  readonly includeConcern: boolean
  readonly questionIds: readonly string[]
}

export interface ReportExperience {
  readonly id: string
  readonly label: string
  readonly counts: Counts
  readonly lines: readonly string[]
}

export interface ReportView {
  readonly rangeLabel: string
  readonly concern: string | null
  readonly experiences: readonly ReportExperience[]
  readonly questions: readonly { id: string; text: string }[]
  readonly footer: string
  readonly sourceRevision: string
  readonly isEmpty: boolean
}

export function projectReport(
  source: Snapshot,
  selection: Selection,
  catalogue: readonly Experience[],
  label: LevelLabel,
  today: Day,
): ReportView {
  const byId = new Map(catalogue.map(e => [e.id, e]))
  const experiences: ReportExperience[] = []
  for (const id of selection.experienceIds) {
    const e = byId.get(id)
    if (!e) continue
    const counts = summarise(source.rows, id, selection.range)
    const seen = ratingsFor(source.rows, id, selection.range)
    const first = seen.entries().next().value
    const single = counts.rated === 1 && first ? { day: first[0], value: first[1] } : undefined
    experiences.push(
      Object.freeze({ id, label: e.label, counts: Object.freeze(counts), lines: Object.freeze(describeForReport(counts, e, label, single)) }),
    )
  }

  const concernText = source.agenda.concern.trim()
  const concern = selection.includeConcern && concernText ? concernText : null
  const wanted = new Set(selection.questionIds)
  const questions = source.agenda.questions
    .filter(q => wanted.has(q.id) && q.text.trim())
    .map(q => Object.freeze({ id: q.id, text: q.text.trim() }))

  return Object.freeze({
    rangeLabel: formatRange(selection.range),
    concern,
    experiences: Object.freeze(experiences),
    questions: Object.freeze(questions),
    footer: `Self-reported daily impact · None / A little / Some / A lot. Unrated days are unknown. Prepared ${formatFull(today)}.`,
    sourceRevision: source.revision,
    isEmpty: !concern && experiences.length === 0 && questions.length === 0,
  })
}
