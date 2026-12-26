/**
 * A calendar day in the user's own time zone, counted from 1 January 1970.
 * Neighbouring days differ by one, whatever the clocks do in between.
 */
export type Day = number

const MS_PER_DAY = 864e5

export const toDay = (date: Date): Day =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY

/** Weeks start on Monday. 1 January 1970 was a Thursday. */
export const weekOf = (day: Day) => Math.floor((day + 3) / 7)

const formatter = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', {
    ...options,
    timeZone: 'UTC',
  })
  return (day: Day) => format.format(day * MS_PER_DAY)
}

const weekday = formatter({ weekday: 'long' })
/** 26 Dec */
export const shortDate = formatter({ day: 'numeric', month: 'short' })
/** Sat 26 Dec */
export const longDate = formatter({
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

/** Today, Yesterday, then the weekday. Only clear within the last week. */
export function dayName(day: Day, today: Day) {
  if (day === today) return 'Today'
  if (day === today - 1) return 'Yesterday'
  return weekday(day)
}
