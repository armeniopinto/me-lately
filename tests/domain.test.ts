import { describe, expect, it } from 'vitest'
import { addDays, diffDays, formatRange, isDay, lastDays, rangeDays, rangeLength } from '../src/domain/dates'
import { projectReport } from '../src/domain/report'
import { compare, summarise } from '../src/domain/summary'
import type { DayRecord, Experience, Impact } from '../src/domain/types'
import { describeForReport, describeForYou } from '../src/domain/words'
import { TODAY, WEEK, golden, previousWeek, rec } from './fixture'

const label = (v: Impact) => ['None', 'A little', 'Some', 'A lot'][v]!
const sleep: Experience = { id: 'sleep', label: 'Sleep disruption', short: 'Sleep', lower: 'sleep' }
const conc: Experience = { id: 'concentration', label: 'Difficulty concentrating', short: 'Concentration', lower: 'concentration' }
const catalogue = [sleep, conc]

describe('golden fixture counts (section 5)', () => {
  it('sleep D=7 N=5 A=4 H=3', () => {
    expect(summarise(golden, 'sleep', WEEK)).toEqual({ days: 7, rated: 5, affected: 4, someOrALot: 3 })
  })
  it('concentration D=7 N=4 A=3 H=2', () => {
    expect(summarise(golden, 'concentration', WEEK)).toEqual({ days: 7, rated: 4, affected: 3, someOrALot: 2 })
  })
  it('six dates contain ratings, one has none', () => {
    const rated = new Set(golden.filter(r => Object.keys(r.ratings).length > 0).map(r => r.day))
    expect(rated.size).toBe(6)
    expect(rangeDays(WEEK).filter(d => !rated.has(d))).toEqual(['2026-06-13'])
  })
  it('clearing the 11 June sleep rating: N=4 A=4 H=3 and comparison disabled', () => {
    const edited = golden.map(r => (r.day === '2026-06-11' ? rec(r.day, { concentration: 1 }) : r))
    expect(summarise(edited, 'sleep', WEEK)).toEqual({ days: 7, rated: 4, affected: 4, someOrALot: 3 })
    expect(compare([...previousWeek, ...edited], 'sleep', TODAY, 7).show).toBe(false)
  })
  it('deleting the 14 June entry: sleep N=4 A=3 H=2', () => {
    const edited = golden.filter(r => r.day !== '2026-06-14')
    expect(summarise(edited, 'sleep', WEEK)).toEqual({ days: 7, rated: 4, affected: 3, someOrALot: 2 })
  })
  it('an entry for a different experience contributes nothing', () => {
    const extra = [...golden, rec('2026-06-13', { 'hot-flushes': 3 })]
    expect(summarise(extra, 'sleep', WEEK)).toEqual(summarise(golden, 'sleep', WEEK))
  })
})

describe('comparison (section 5 proposal)', () => {
  const rows = [...previousWeek, ...golden]
  it('sleep: 3 of 5 this week and 1 of 5 the previous week', () => {
    const c = compare(rows, 'sleep', TODAY, 7)
    expect(c.show).toBe(true)
    expect(c.current.range).toEqual(WEEK)
    expect(c.previous.range).toEqual({ start: '2026-06-01', end: '2026-06-07' })
    expect([c.current.counts.someOrALot, c.current.counts.rated]).toEqual([3, 5])
    expect([c.previous.counts.someOrALot, c.previous.counts.rated]).toEqual([1, 5])
  })
  it('concentration is suppressed even though the earlier week is complete', () => {
    const c = compare(rows, 'concentration', TODAY, 7)
    expect(c.previous.counts.rated).toBe(7)
    expect(c.show).toBe(false)
  })
})

describe('sentences', () => {
  it('second person', () => {
    expect(describeForYou(summarise(golden, 'sleep', WEEK), sleep, label)).toEqual([
      'Sleep affected you on 4 of the 5 days you rated it.',
      'You chose Some or A lot on 3 days.',
    ])
    expect(describeForYou(summarise([], 'sleep', WEEK), sleep, label)).toEqual(['No sleep ratings in this period.'])
    const one = [rec('2026-06-12', { sleep: 1 })]
    expect(describeForYou(summarise(one, 'sleep', WEEK), sleep, label, { day: '2026-06-12', value: 1 })).toEqual([
      'You rated sleep once in this period: A little on 12 June.',
    ])
  })
  it('first person matches the example report', () => {
    expect(describeForReport(summarise(golden, 'sleep', WEEK), sleep, label)).toEqual([
      'Sleep affected me on 4 of 5 rated days. I chose Some or A lot on 3.',
      'Two days were unrated.',
    ])
    expect(describeForReport(summarise(golden, 'concentration', WEEK), conc, label)).toEqual([
      'Concentration affected me on 3 of 4 rated days. I chose Some or A lot on 2.',
      'Three days were unrated.',
    ])
  })
})

describe('report projection', () => {
  const agenda = {
    concern: 'I’m struggling to concentrate at work after broken sleep.',
    questions: [
      { id: 'q1', text: 'What else could be contributing?' },
      { id: 'q2', text: 'SECRET-UNSELECTED-QUESTION' },
    ],
  }
  const snap = { rows: golden, agenda, revision: '1' }

  it('includes only selected items', () => {
    const v = projectReport(snap, { range: WEEK, experienceIds: ['sleep'], includeConcern: true, questionIds: ['q1'] }, catalogue, label, TODAY)
    expect(v.rangeLabel).toBe('8–14 June 2026')
    expect(v.experiences.map(e => e.id)).toEqual(['sleep'])
    expect(v.questions.map(q => q.text)).toEqual(['What else could be contributing?'])
    expect(JSON.stringify(v)).not.toContain('SECRET-UNSELECTED-QUESTION')
    expect(JSON.stringify(v)).not.toContain('Concentration affected')
    expect(v.footer).toContain('Prepared 14 June 2026')
    expect(Object.isFrozen(v)).toBe(true)
  })
  it('excluded content does not change output', () => {
    const sel = { range: WEEK, experienceIds: ['sleep'], includeConcern: false, questionIds: [] }
    const a = projectReport(snap, sel, catalogue, label, TODAY)
    const b = projectReport({ ...snap, agenda: { concern: 'OTHER', questions: [{ id: 'q1', text: 'X' }] } }, sel, catalogue, label, TODAY)
    expect(a).toEqual(b)
  })
  it('agenda without data still renders (T06)', () => {
    const v = projectReport({ rows: [], agenda, revision: '1' }, { range: WEEK, experienceIds: [], includeConcern: true, questionIds: ['q1'] }, catalogue, label, TODAY)
    expect(v.isEmpty).toBe(false)
    expect(v.experiences).toEqual([])
  })
})

describe('properties', () => {
  function randomRows(seed: number): DayRecord[] {
    let s = seed
    const rnd = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)
    const rows: DayRecord[] = []
    for (let i = 0; i < 40; i++) {
      if (rnd() < 0.3) continue
      const ratings: Record<string, Impact> = {}
      if (rnd() < 0.7) ratings.sleep = Math.floor(rnd() * 4) as Impact
      if (rnd() < 0.5) ratings.other = Math.floor(rnd() * 4) as Impact
      if (Object.keys(ratings).length) rows.push(rec(addDays('2026-05-20', i), ratings))
    }
    return rows
  }
  it('0 <= H <= A <= N <= D, order-independent', () => {
    for (let seed = 1; seed < 200; seed++) {
      const rows = randomRows(seed)
      const r = lastDays('2026-06-20', 28)
      const c = summarise(rows, 'sleep', r)
      expect(0 <= c.someOrALot && c.someOrALot <= c.affected && c.affected <= c.rated && c.rated <= c.days).toBe(true)
      expect(summarise([...rows].reverse(), 'sleep', r)).toEqual(c)
    }
  })
})

describe('dates (T05)', () => {
  it('validates calendar dates', () => {
    expect(isDay('2028-02-29')).toBe(true)
    expect(isDay('2026-02-29')).toBe(false)
    expect(isDay('2026-13-01')).toBe(false)
    expect(isDay('2026-6-1')).toBe(false)
  })
  it('stays stable across UK clock changes and leap days', () => {
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29')
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30')
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
    expect(diffDays('2026-03-01', '2026-04-01')).toBe(31)
  })
  it('inclusive ranges have the requested length', () => {
    for (const n of [7, 28, 90]) {
      expect(rangeLength(lastDays('2026-03-30', n))).toBe(n)
      expect(rangeDays(lastDays('2026-10-27', n))).toHaveLength(n)
    }
  })
  it('formats ranges in UK style', () => {
    expect(formatRange({ start: '2026-05-29', end: '2026-06-04' })).toBe('29 May – 4 June 2026')
    expect(formatRange({ start: '2026-12-28', end: '2027-01-03' })).toBe('28 December 2026 – 3 January 2027')
  })
})
