import { afterEach, expect, it, vi } from 'vitest'
import { calendar } from '../src/domain/calendar.svelte'
import {
  currentDay,
  nextChange,
  toDay,
  weekOf,
  weekStart,
} from '../src/domain/day'

afterEach(() => {
  vi.unstubAllEnvs()
  calendar.dayEndsAt = 4
  calendar.weekStart = 0
})

// Both change their clocks, in opposite halves of the year. A tick landing on
// the wrong day would never announce itself.
it.each(['Europe/London', 'America/Santiago', 'Asia/Tokyo'])(
  'gives every calendar day in %s its own number, from its first minute to its last',
  (zone) => {
    vi.stubEnv('TZ', zone)
    const first = toDay(new Date(2026, 0, 1, 12))
    for (let i = 0; i < 365; i++) {
      expect(toDay(new Date(2026, 0, 1 + i, 0, 1))).toBe(first + i)
      expect(toDay(new Date(2026, 0, 1 + i, 23, 59))).toBe(first + i)
    }
  },
)

it('stays on the day before until 4am', () => {
  const saturday = toDay(new Date(2026, 11, 26, 12))
  const at = (date: number, hour: number, minute = 0) =>
    new Date(2026, 11, date, hour, minute)
  expect(currentDay(at(26, 23, 59))).toBe(saturday)
  expect(currentDay(at(27, 0, 20))).toBe(saturday)
  expect(currentDay(at(27, 3, 59))).toBe(saturday)
  expect(currentDay(at(27, 4))).toBe(saturday + 1)
})

it('changes day at the chosen hour, including midnight', () => {
  const midnight = new Date(2026, 11, 27)
  const sunday = toDay(midnight)
  calendar.dayEndsAt = 6
  expect(currentDay(new Date(2026, 11, 27, 5, 59))).toBe(sunday - 1)
  expect(nextChange(midnight)).toBe(new Date(2026, 11, 27, 6).getTime())
  expect(currentDay(new Date(2026, 11, 27, 6))).toBe(sunday)
  calendar.dayEndsAt = 0
  expect(currentDay(midnight)).toBe(sunday)
})

it('groups Sunday with the following Monday when weeks start on Sunday', () => {
  const sunday = toDay(new Date(2026, 11, 27))
  calendar.weekStart = 6
  expect(weekStart(weekOf(sunday + 1))).toBe(sunday)
  expect(weekOf(sunday - 1)).not.toBe(weekOf(sunday))
})
