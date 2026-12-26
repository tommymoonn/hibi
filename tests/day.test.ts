import { afterEach, expect, it, vi } from 'vitest'
import { currentDay, toDay } from '../src/domain/day'

afterEach(() => vi.unstubAllEnvs())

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
