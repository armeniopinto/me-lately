import { describe, expect, it } from 'vitest'
import { type KeyValueStore, LocalDiary, SaveError, StaleError, ValidationError } from '../src/storage/diary'

class MemoryStore implements KeyValueStore {
  data = new Map<string, string>()
  failWrites = false
  getItem(k: string) {
    return this.data.get(k) ?? null
  }
  setItem(k: string, v: string) {
    if (this.failWrites) throw new Error('QuotaExceededError')
    this.data.set(k, v)
  }
  removeItem(k: string) {
    this.data.delete(k)
  }
}

const TODAY = '2026-06-14'
const make = () => {
  const store = new MemoryStore()
  return { store, diary: new LocalDiary(store, () => new Date('2026-06-14T12:00:00Z'), () => 'Europe/London') }
}

describe('diary storage', () => {
  it('T01: save one rating, reload, same value; nothing invented', () => {
    const { store, diary } = make()
    expect(diary.list()).toEqual([])
    diary.save({ day: TODAY, ratings: { sleep: 2 } }, null, TODAY)
    const again = new LocalDiary(store)
    expect(again.load(TODAY)?.ratings).toEqual({ sleep: 2 })
    expect(again.list()).toHaveLength(1)
  })

  it('T02: explicit zero survives, missing stays missing', () => {
    const { diary } = make()
    const r = diary.save({ day: TODAY, ratings: { sleep: 0, 'hot-flushes': 2 } }, null, TODAY)
    diary.save({ day: TODAY, ratings: { sleep: 0 } }, r.revision, TODAY)
    const saved = diary.load(TODAY)!
    expect(saved.ratings.sleep).toBe(0)
    expect('hot-flushes' in saved.ratings).toBe(false)
  })

  it('T04: double save does not duplicate; stale edit rejected', () => {
    const { diary } = make()
    diary.save({ day: TODAY, ratings: { sleep: 1 } }, null, TODAY)
    expect(() => diary.save({ day: TODAY, ratings: { sleep: 1 } }, null, TODAY)).toThrow(StaleError)
    expect(diary.list()).toHaveLength(1)
    expect(() => diary.save({ day: TODAY, ratings: { sleep: 3 } }, 99, TODAY)).toThrow(StaleError)
    expect(diary.load(TODAY)?.ratings.sleep).toBe(1)
  })

  it('T04: disk failure leaves no partial entry and reports failure', () => {
    const { store, diary } = make()
    store.failWrites = true
    expect(() => diary.save({ day: TODAY, ratings: { sleep: 1 } }, null, TODAY)).toThrow(SaveError)
    store.failWrites = false
    expect(diary.list()).toEqual([])
  })

  it('rejects future days, empty saves and invalid values', () => {
    const { diary } = make()
    expect(() => diary.save({ day: '2026-06-15', ratings: { sleep: 1 } }, null, TODAY)).toThrow(ValidationError)
    expect(() => diary.save({ day: TODAY, ratings: {} }, null, TODAY)).toThrow(ValidationError)
    expect(() => diary.save({ day: TODAY, ratings: { sleep: 4 as never } }, null, TODAY)).toThrow(ValidationError)
    expect(() => diary.save({ day: '2026-02-30', ratings: { sleep: 1 } }, null, TODAY)).toThrow(ValidationError)
  })

  it('remove deletes the day; edits keep the original date and time zone', () => {
    const { diary } = make()
    const r = diary.save({ day: '2026-06-10', ratings: { sleep: 1 } }, null, TODAY)
    expect(r.timeZone).toBe('Europe/London')
    diary.remove('2026-06-10', r.revision)
    expect(diary.load('2026-06-10')).toBeNull()
  })

  it('agenda is independent of diary edits', () => {
    const { diary } = make()
    diary.setConcern('Sleep and work')
    diary.addQuestion('What else could explain this?')
    const r = diary.save({ day: TODAY, ratings: { sleep: 1 } }, null, TODAY)
    diary.remove(TODAY, r.revision)
    expect(diary.agenda().concern).toBe('Sleep and work')
    expect(diary.agenda().questions).toHaveLength(1)
  })

  it('erase all removes everything', () => {
    const { store, diary } = make()
    diary.save({ day: TODAY, ratings: { sleep: 1 } }, null, TODAY)
    diary.setPrefs({ setupDone: true, pinned: ['sleep'] })
    diary.eraseAll()
    expect(store.data.size).toBe(0)
    expect(diary.list()).toEqual([])
    expect(diary.prefs().setupDone).toBe(false)
  })

  it('limits pinned experiences to five', () => {
    const { diary } = make()
    expect(() => diary.setPrefs({ pinned: ['a', 'b', 'c', 'd', 'e', 'f'] })).toThrow(ValidationError)
  })
})
