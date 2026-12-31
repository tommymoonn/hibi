import { describe, expect, it } from 'vitest'
import { toDay } from '../src/domain/day'
import { guessIcon } from '../src/domain/icons'
import { Habit, Journal } from '../src/domain/journal.svelte'
import { bestRun, currentRun, planKept } from '../src/domain/progress'

/** Monday 7 to Sunday 27 December 2026 are three whole weeks. */
const december = (date: number) => toDay(new Date(2026, 11, date))

const habit = (perWeek: number, dates: number[], since = 1) =>
  new Habit({
    name: 'Read',
    perWeek,
    since: december(since),
    days: dates.map(december),
    notes: [],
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

it('runs in weeks, Monday to Sunday, with any other plan', () => {
  // The first and last day of one week, then of the next, then only one.
  const twice = habit(2, [7, 13, 14, 20, 21])
  expect(currentRun(twice, december(27))).toEqual({ length: 2, unit: 'week' })
  expect(currentRun(twice, december(28)).length).toBe(0)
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

it('judges earlier weeks by the plan they had', () => {
  // Twice a week for two weeks, then daily from Monday 21 December.
  const read = habit(2, [7, 9, 15, 17, 21, 22, 23], 7)
  read.setPlan({ perWeek: 7 }, december(23))
  const reopened = new Habit(read.toJSON())
  expect(planKept(reopened, december(23), 17).share).toBe(1)
  expect(bestRun(reopened)).toEqual({ length: 2, unit: 'week' })
})

it('keeps the weekdays earlier weeks were planned for', () => {
  const run = habit(3, [], 7)
  run.setPlan({ perWeek: 3, weekdays: [0, 2, 4] }, december(7))
  // Tuesdays and Thursdays from Monday 21 December.
  run.setPlan({ perWeek: 2, weekdays: [1, 3] }, december(23))
  const reopened = new Habit(run.toJSON())
  const daysOff = (dates: number[]) =>
    dates.filter((date) => reopened.isDayOff(december(date)))
  expect(daysOff([14, 15, 16, 17, 18])).toEqual([15, 17])
  expect(daysOff([21, 22, 23, 24, 25])).toEqual([21, 23, 25])
})

it('does not count a daily habit as behind before the day is over', () => {
  const daily = habit(7, [24, 25], 24)
  expect(planKept(daily, december(26), 3).share).toBe(1)
  expect(planKept(daily, december(27), 4).share).toBeCloseTo(2 / 3)
})

it('does not hold the weeks it was retired against a habit', () => {
  const daily = habit(7, [1, 2, 3, 4, 5, 6, 21])
  daily.retiredOn = december(6)
  daily.bringBack(december(21))
  expect(planKept(daily, december(21), 21).share).toBe(1)
})

describe('what is left for tonight', () => {
  it('leaves out a habit whose week is already met', () => {
    const twice = habit(2, [7, 9])
    expect(twice.isSettled(december(9))).toBe(true)
    expect(twice.isSettled(december(13))).toBe(true)
    // One tick so far, then a new week.
    expect(twice.isSettled(december(8))).toBe(false)
    expect(twice.isSettled(december(14))).toBe(false)
  })

  it('leaves out a habit on its days off', () => {
    const run = habit(3, [])
    run.setPlan({ perWeek: 3, weekdays: [0, 2, 4] }, december(7))
    const journal = new Journal({
      trackers: [
        { name: 'Body', color: 'blue', icon: guessIcon(''), habits: [] },
      ],
    })
    journal.trackers[0]!.insert(run)
    journal.trackers[0]!.insert(habit(7, [21, 22]))
    expect(journal.isDone(december(21))).toBe(false)
    expect(journal.isDone(december(22))).toBe(true)
    expect(journal.isDone(december(24))).toBe(false)
  })
})
