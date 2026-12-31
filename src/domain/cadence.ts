import { weekdays as inOrder } from './day'

export interface Plan {
  /** Days a week. */
  perWeek: number
  /** Which ones, from Monday at 0. Missing when any will do. */
  weekdays?: readonly number[]
}

const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const weekdayNames = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const MON_TO_FRI = { perWeek: 5, weekdays: [0, 1, 2, 3, 4] }

export function cadence({ perWeek, weekdays }: Plan) {
  if (weekdays) {
    if (weekdays.join() === MON_TO_FRI.weekdays.join()) return 'Mon to Fri'
    const names = (isOn: boolean) =>
      inOrder()
        .filter((i) => weekdays.includes(i) === isOn)
        .map((i) => SHORT[i])
    const off = names(false)
    if (off.length <= 2) return `All but ${off.join(' and ')}`
    return names(true).join(', ')
  }
  if (perWeek === 7) return 'Every day'
  if (perWeek === 1) return 'Once a week'
  if (perWeek === 2) return 'Twice a week'
  return `${perWeek} days a week`
}

export const keyOf = ({ perWeek, weekdays }: Plan) =>
  weekdays ? `on ${weekdays.join()}` : `${perWeek}`

/** Every plan there is to choose, with the one it has if that's its own. */
export function plansFor(plan: Plan) {
  const plans: Plan[] = [
    { perWeek: 7 },
    MON_TO_FRI,
    ...[6, 5, 4, 3, 2, 1].map((perWeek) => ({ perWeek })),
  ]
  const isListed = plans.some((other) => keyOf(other) === keyOf(plan))
  return isListed ? plans : [plan, ...plans]
}

export const isPicked = ({ perWeek, weekdays }: Plan, weekday: number) =>
  weekdays ? weekdays.includes(weekday) : perWeek === 7

/** All seven is every day, and none is once a week on any. */
export function pick(plan: Plan, weekday: number): Plan {
  const weekdays = [0, 1, 2, 3, 4, 5, 6].filter(
    (i) => isPicked(plan, i) !== (i === weekday),
  )
  if (!weekdays.length) return { perWeek: 1 }
  const { length: perWeek } = weekdays
  return perWeek === 7 ? { perWeek } : { perWeek, weekdays }
}
