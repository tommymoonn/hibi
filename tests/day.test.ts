import { afterEach, expect, it, vi } from 'vitest'
import { toDay } from '../src/domain/day'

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
