// Local storage adapter for the spike. Everything stays in this browser.
// Not encrypted. Clearing browser data erases it. See README "Known limitations".
import { type Day, type Range, currentTimeZone, inRange, isDay } from '../domain/dates'
import { type Agenda, type DayDraft, type DayRecord, type Impact, type Question, SCALE_VERSION, isImpact } from '../domain/types'

export const STORAGE_KEY = 'me-lately:v1'
export const SCHEMA_VERSION = 1

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface Preferences {
  readonly setupDone: boolean
  readonly pinned: readonly string[]
  readonly wording: 'a' | 'b'
}

interface State {
  schema: number
  revision: number
  prefs: Preferences
  days: Record<Day, DayRecord>
  agenda: Agenda
}

export class SaveError extends Error {
  constructor(cause: unknown) {
    super("This entry hasn't been saved")
    this.name = 'SaveError'
    this.cause = cause
  }
}

export class StaleError extends Error {
  constructor() {
    super('This day changed somewhere else. Reload it to see the latest version.')
    this.name = 'StaleError'
  }
}

export class ValidationError extends Error {
  override name = 'ValidationError'
}

export const MAX_PINNED = 5
export const MAX_QUESTION = 500
export const MAX_CONCERN = 600

const emptyState = (): State => ({
  schema: SCHEMA_VERSION,
  revision: 0,
  prefs: { setupDone: false, pinned: [], wording: 'a' },
  days: {},
  agenda: { concern: '', questions: [] },
})

function cleanRecord(raw: unknown): DayRecord | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (!isDay(r.day) || !r.ratings || typeof r.ratings !== 'object') return null
  const ratings: Record<string, Impact> = {}
  for (const [k, v] of Object.entries(r.ratings as Record<string, unknown>)) if (isImpact(v)) ratings[k] = v
  if (Object.keys(ratings).length === 0) return null
  return {
    day: r.day,
    timeZone: typeof r.timeZone === 'string' ? r.timeZone : 'unknown',
    scaleVersion: typeof r.scaleVersion === 'number' ? r.scaleVersion : SCALE_VERSION,
    ratings,
    revision: typeof r.revision === 'number' ? r.revision : 1,
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : '',
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : '',
  }
}

export class LocalDiary {
  constructor(
    private readonly store: KeyValueStore,
    private readonly clock: () => Date = () => new Date(),
    private readonly timeZone: () => string = currentTimeZone,
  ) {}

  // ---------- low level ----------

  private read(): State {
    const raw = this.store.getItem(STORAGE_KEY)
    if (!raw) return emptyState()
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new Error('Saved data could not be read.')
    }
    const p = parsed as Partial<State>
    if (typeof p.schema !== 'number' || p.schema > SCHEMA_VERSION) {
      throw new Error('Saved data is from a newer version of Me, Lately.')
    }
    const base = emptyState()
    const days: Record<Day, DayRecord> = {}
    for (const v of Object.values(p.days ?? {})) {
      const rec = cleanRecord(v)
      if (rec) days[rec.day] = rec
    }
    const prefs = p.prefs ?? base.prefs
    const agenda = p.agenda ?? base.agenda
    return {
      schema: SCHEMA_VERSION,
      revision: typeof p.revision === 'number' ? p.revision : 0,
      prefs: {
        setupDone: Boolean(prefs.setupDone),
        pinned: Array.isArray(prefs.pinned) ? prefs.pinned.filter(x => typeof x === 'string').slice(0, MAX_PINNED) : [],
        wording: prefs.wording === 'b' ? 'b' : 'a',
      },
      days,
      agenda: {
        concern: typeof agenda.concern === 'string' ? agenda.concern : '',
        questions: Array.isArray(agenda.questions)
          ? agenda.questions.filter((q): q is Question => !!q && typeof q.id === 'string' && typeof q.text === 'string')
          : [],
      },
    }
  }

  /** Writes the whole state in one setItem call, so a save is all or nothing. */
  private write(state: State): void {
    state.revision += 1
    try {
      this.store.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      throw new SaveError(e)
    }
  }

  private now(): string {
    return this.clock().toISOString()
  }

  /** Changes whenever anything is saved. Used to invalidate report previews. */
  revision(): string {
    return String(this.read().revision)
  }

  // ---------- diary ----------

  load(day: Day): DayRecord | null {
    return this.read().days[day] ?? null
  }

  list(range?: Range): DayRecord[] {
    const all = Object.values(this.read().days)
    return (range ? all.filter(r => inRange(r.day, range)) : all).sort((a, b) => (a.day < b.day ? -1 : 1))
  }

  /**
   * expectedRevision null = create only. Otherwise must match the saved record.
   * `today` is the device's local date; future days are rejected.
   */
  save(draft: DayDraft, expectedRevision: number | null, today: Day): DayRecord {
    if (!isDay(draft.day)) throw new ValidationError('Invalid date.')
    if (draft.day > today) throw new ValidationError("You can't record a day that hasn't happened yet.")
    const ratings: Record<string, Impact> = {}
    for (const [k, v] of Object.entries(draft.ratings)) {
      if (!isImpact(v)) throw new ValidationError('Invalid rating.')
      ratings[k] = v
    }
    if (Object.keys(ratings).length === 0) throw new ValidationError('Nothing to save.')

    const state = this.read()
    const existing = state.days[draft.day] ?? null
    if (expectedRevision === null ? existing !== null : existing?.revision !== expectedRevision) {
      throw new StaleError()
    }
    const now = this.now()
    const record: DayRecord = {
      day: draft.day,
      timeZone: existing?.timeZone ?? this.timeZone(),
      scaleVersion: SCALE_VERSION,
      ratings,
      revision: (existing?.revision ?? 0) + 1,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }
    state.days[draft.day] = record
    this.write(state)
    return record
  }

  remove(day: Day, expectedRevision: number): void {
    const state = this.read()
    const existing = state.days[day]
    if (!existing) return
    if (existing.revision !== expectedRevision) throw new StaleError()
    delete state.days[day]
    this.write(state)
  }

  // ---------- preferences ----------

  prefs(): Preferences {
    return this.read().prefs
  }

  setPrefs(patch: Partial<Preferences>): Preferences {
    const state = this.read()
    const next = { ...state.prefs, ...patch }
    if (next.pinned.length > MAX_PINNED) throw new ValidationError(`Choose up to ${MAX_PINNED}.`)
    state.prefs = next
    this.write(state)
    return next
  }

  // ---------- agenda ----------

  agenda(): Agenda {
    return this.read().agenda
  }

  setConcern(text: string): Agenda {
    const state = this.read()
    state.agenda = { ...state.agenda, concern: text.slice(0, MAX_CONCERN) }
    this.write(state)
    return state.agenda
  }

  addQuestion(text: string): Agenda {
    const t = text.trim().slice(0, MAX_QUESTION)
    if (!t) throw new ValidationError('Type a question first.')
    const state = this.read()
    const id = `q${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    state.agenda = { ...state.agenda, questions: [...state.agenda.questions, { id, text: t }] }
    this.write(state)
    return state.agenda
  }

  updateQuestion(id: string, text: string): Agenda {
    const t = text.trim().slice(0, MAX_QUESTION)
    const state = this.read()
    state.agenda = {
      ...state.agenda,
      questions: t
        ? state.agenda.questions.map(q => (q.id === id ? { id, text: t } : q))
        : state.agenda.questions.filter(q => q.id !== id),
    }
    this.write(state)
    return state.agenda
  }

  removeQuestion(id: string): Agenda {
    return this.updateQuestion(id, '')
  }

  // ---------- erase ----------

  eraseAll(): void {
    try {
      this.store.removeItem(STORAGE_KEY)
    } catch (e) {
      throw new SaveError(e)
    }
  }

  hasAnyData(): boolean {
    return this.store.getItem(STORAGE_KEY) !== null
  }
}
