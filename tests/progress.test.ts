import { describe, expect, it } from 'vitest'
import { toDay } from '../src/domain/day'
import { Habit } from '../src/domain/journal.svelte'
import { bestRun, currentRun, planKept } from '../src/domain/progress'

/** Monday 7 to Sunday 27 December 2026 are three whole weeks. */
const december = (date: number) => toDay(new Date(2026, 11, date))

const habit = (perWeek: number, dates: number[], since = 1) =>
  new Habit({
    name: 'Read',
    perWeek,
    since: december(since),
    days: dates.map(december),
  })

describe('a daily habit', () => {
  it('runs for as many days in a row as it was ticked', () => {
    const daily = habit(7, [10, 11, 12, 13, 20, 24, 25, 26])
    expect(currentRun(daily, december(26))).toEqual({ length: 3, unit: 'day' })
    expect(bestRun(daily)).toEqual({ length: 4, unit: 'day' })
  })

  it('keeps its run until a whole day is missed', () => {
    const daily = habit(7, [24, 25])
    expect(currentRun(daily, december(26)).length).toBe(2)
    expect(currentRun(daily, december(27)).length).toBe(0)
  })
})

describe('any other habit', () => {
  it('runs in weeks, Monday to Sunday, that met the plan', () => {
    // The first and last day of one week, then of the next.
    const twice = habit(2, [7, 13, 14, 20])
    expect(currentRun(twice, december(20))).toEqual({ length: 2, unit: 'week' })
    expect(bestRun(twice)).toEqual({ length: 2, unit: 'week' })
    // Two ticks in a row, but in different weeks.
    expect(bestRun(habit(2, [13, 14])).length).toBe(0)
  })

  it('keeps its run until a whole week falls short', () => {
    const twice = habit(2, [7, 13, 14, 20, 21])
    expect(currentRun(twice, december(27)).length).toBe(2)
    expect(currentRun(twice, december(28)).length).toBe(0)
  })
})

describe('the share of the plan kept', () => {
  const share = (...args: Parameters<typeof planKept>) =>
    planKept(...args).share

  it('counts the period up to and including today', () => {
    // Ten days: 17 to 26 December.
    expect(share(habit(7, [16, 17, 26]), december(26), 10)).toBeCloseTo(0.2)
  })

  it('is measured against the plan, and is never more than all of it', () => {
    expect(share(habit(2, [15, 22]), december(26), 14)).toBeCloseTo(0.5)
    expect(share(habit(1, [20, 21, 22, 23]), december(26), 14)).toBe(1)
  })

  it('does not hold the days before a habit began against it', () => {
    expect(share(habit(7, [25, 26], 23), december(26), 90)).toBeCloseTo(0.5)
  })
})
