import { type Day, weekOf, weekStart } from './day'
import type { Measure } from './journal.svelte'

export type Entry = [day: Day, amount: number]

const format = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 })
export const inFigures = (amount: number) => format.format(amount)

/** Worked out from others, so no more exact than it has to be. */
export const roundly = (amount: number) =>
  inFigures(
    Math.abs(amount) < 1000 ? Math.round(amount * 10) / 10 : Math.round(amount),
  )

export const withUnit = (text: string, { unit }: Measure) =>
  unit ? `${text} ${unit}` : text

/** 78 kg, or 2,200 to 2,500 kcal. Empty without a goal. */
export const goalInWords = (measure: Measure) =>
  measure.target.length
    ? withUnit(measure.target.map(inFigures).join(' to '), measure)
    : ''

/**
 * What was typed, as a number. After a plus, it goes on top of what's there.
 * Null for nothing, undefined for what isn't a number.
 */
export function readAmount(text: string, current: number | null) {
  const plain = text
    .trim()
    .replace(/[,\s](?=\d{3}(?!\d))/g, '')
    .replace(',', '.')
  if (!plain) return null
  if (!/^\+?(\d+\.?\d*|\.\d+)$/.test(plain)) return undefined
  const amount = Number(plain) + (plain.startsWith('+') ? (current ?? 0) : 0)
  return Math.round(amount * 100) / 100
}

/** Oldest first, over so many days up to today. */
export const entriesWithin = (measure: Measure, today: Day, period: number) =>
  [...measure.entries]
    .filter(([day]) => day > today - period && day <= today)
    .sort(([a], [b]) => a - b)

export const latest = (measure: Measure, today: Day): Entry | undefined =>
  entriesWithin(measure, today, Infinity).at(-1)

export const average = (entries: Entry[]) =>
  entries.reduce((sum, [, amount]) => sum + amount, 0) / entries.length

/** One for each week that has any, on its Monday. */
export function weeklyAverages(entries: Entry[]): Entry[] {
  const weeks = new Map<number, Entry[]>()
  for (const entry of entries) {
    const week = weekOf(entry[0])
    weeks.set(week, [...(weeks.get(week) ?? []), entry])
  }
  return [...weeks].map(([week, all]) => [weekStart(week), average(all)])
}

/** Where the latest number is from the goal. */
export function goalStatus(measure: Measure, today: Day) {
  const [low, high] = measure.target
  const entries = entriesWithin(measure, today, Infinity)
  const first = entries[0]?.[1]
  const now = entries.at(-1)?.[1]
  if (low === undefined) return 'Not set'
  if (first === undefined || now === undefined) return 'Nothing yet'
  const away = (amount: number) => withUnit(inFigures(amount), measure)
  if (high === undefined) {
    // Up to it or down to it, from wherever the first number was.
    const isReached = first <= low ? now >= low : now <= low
    return isReached ? 'Reached' : `${away(Math.abs(low - now))} to go`
  }
  if (now < low) return `${away(low - now)} under`
  return now > high ? `${away(now - high)} over` : 'In range'
}
