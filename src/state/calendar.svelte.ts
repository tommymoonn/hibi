import { calendar } from '../domain/calendar.svelte'
import { recall, remember } from './preference'

export { calendar }

const KEY = 'hibi:calendar'

try {
  Object.assign(calendar, JSON.parse(recall(KEY) ?? '{}'))
} catch {
  // Keep the defaults.
}

export function choose(choices: Partial<typeof calendar>) {
  Object.assign(calendar, choices)
  remember(KEY, JSON.stringify(calendar))
}
