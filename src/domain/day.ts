import { calendar } from './calendar.svelte'

/**
 * A calendar day in the user's own time zone, counted from 1 January 1970.
 * Neighbouring days differ by one, whatever the clocks do in between.
 */
export type Day = number

const MS_PER_DAY = 864e5

export const toDay = (date: Date): Day =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY

/** Past midnight, with the day not over yet. */
export const isLate = (now: Date) => now.getHours() < calendar.dayEndsAt

/** The day being lived, which isn't always the calendar's. */
export const currentDay = (now: Date): Day => toDay(now) - (isLate(now) ? 1 : 0)

/** When either of those next changes. */
export const nextChange = (now: Date) =>
  new Date(now).setHours(isLate(now) ? calendar.dayEndsAt : 24, 0, 0, 0)

/** Days from the start of its week to 1 January 1970, a Thursday. */
const offset = () => (10 - calendar.weekStart) % 7
export const weekOf = (day: Day) => Math.floor((day + offset()) / 7)
export const weekStart = (week: number): Day => week * 7 - offset()
/** Monday is 0, whatever weeks start on. */
export const weekdayOf = (day: Day) => (((day + 3) % 7) + 7) % 7
/** All seven, in the order weeks run. */
export const weekdays = () =>
  Array.from({ length: 7 }, (_, i) => (calendar.weekStart + i) % 7)
export const mondayOf = (day: Day) => weekStart(weekOf(day))

/** The first of the month, or of one so many months away. */
export function monthStart(day: Day, by = 0): Day {
  const date = new Date(day * MS_PER_DAY)
  return (
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + by, 1) / MS_PER_DAY
  )
}

const formatter = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', {
    ...options,
    timeZone: 'UTC',
  })
  return (day: Day) => format.format(day * MS_PER_DAY).replace(',', '')
}

export const weekday = formatter({ weekday: 'long' })
const dateParts = { weekday: 'short', day: 'numeric', month: 'short' } as const
const thisYear = formatter(dateParts)
const otherYear = formatter({ ...dateParts, year: 'numeric' })
const year = formatter({ year: 'numeric' })
export const shortWeekday = formatter({ weekday: 'short' })
const monthDay = formatter({ day: 'numeric', month: 'short' })
const monthDayYear = formatter({
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const dayAndMonth = formatter({ day: 'numeric', month: 'long' })
const longMonth = formatter({ month: 'long' })
const longMonthYear = formatter({ month: 'long', year: 'numeric' })

export const dayOfMonth = formatter({ day: 'numeric' })
export const monthName = formatter({ month: 'short' })

/** Today, Yesterday, then Sat 26 Dec, with any year but this one. */
export function dateName(day: Day, today: Day) {
  if (day >= today - 1) return dayName(day, today)
  return year(day) === year(today) ? thisYear(day) : otherYear(day)
}

/** Always the date: Sat 26 Dec, or 26 Dec 2025 in another year. */
export const plainDate = (day: Day, today: Day) =>
  year(day) === year(today) ? thisYear(day) : monthDayYear(day)

/** Today, Wednesday, 3 December, or 3 Dec 2025: what a day is called alone. */
export function dayTitle(day: Day, today: Day) {
  if (day > today - 7) return dayName(day, today)
  return year(day) === year(today) ? dayAndMonth(day) : monthDayYear(day)
}

/** Today, Yesterday, then the weekday. Only clear within the last week. */
export function dayName(day: Day, today: Day) {
  if (day === today) return 'Today'
  if (day === today - 1) return 'Yesterday'
  return weekday(day)
}

/** 3 Dec, with any year but this one. */
export const shortDate = (day: Day, today: Day) =>
  year(day) === year(today) ? monthDay(day) : monthDayYear(day)

/** December, with any year but this one. */
export const monthHeading = (day: Day, today: Day) =>
  year(day) === year(today) ? longMonth(day) : longMonthYear(day)

/** What goes under a day's number: Today, Yesterday, or Sat. */
export const besideNumber = (day: Day, today: Day) =>
  day >= today - 1 ? dayName(day, today) : shortWeekday(day)
