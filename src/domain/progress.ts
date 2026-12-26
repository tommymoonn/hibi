import { type Day, weekOf } from './day'
import type { Habit } from './journal.svelte'

export interface Run {
  length: number
  unit: 'day' | 'week'
}

/**
 * What a run is counted in. A daily habit runs in days; any other runs in weeks
 * that met the plan, so a planned day off never breaks it.
 */
function milestones(habit: Habit): {
  reached: ReadonlySet<number>
  unit: Run['unit']
} {
  if (habit.perWeek === 7) return { reached: habit.days, unit: 'day' }

  const ticks = new Map<number, number>()
  for (const day of habit.days) {
    const week = weekOf(day)
    ticks.set(week, (ticks.get(week) ?? 0) + 1)
  }
  const reached = new Set<number>()
  for (const [week, count] of ticks) {
    if (count >= habit.perWeek) reached.add(week)
  }
  return { reached, unit: 'week' }
}

/** The run up to now. A day or week still under way doesn't end it. */
export function currentRun(habit: Habit, today: Day): Run {
  const { reached, unit } = milestones(habit)
  const now = unit === 'day' ? today : weekOf(today)
  const end = reached.has(now) ? now : now - 1
  let length = 0
  while (reached.has(end - length)) length++
  return { length, unit }
}

export function bestRun(habit: Habit): Run {
  const { reached, unit } = milestones(habit)
  let best = 0
  for (const start of reached) {
    if (reached.has(start - 1)) continue
    let length = 1
    while (reached.has(start + length)) length++
    best = Math.max(best, length)
  }
  return { length: best, unit }
}

/**
 * How much of the plan was kept over the last `period` days, from 0 to 1. A
 * habit younger than the period is only measured since it began.
 */
export function planKept(habit: Habit, today: Day, period: number) {
  let done = 0
  let first = habit.since
  for (const day of habit.days) {
    first = Math.min(first, day)
    if (day <= today && day > today - period) done++
  }
  const days = Math.min(period, today - first + 1)
  return { done, days, share: Math.min(1, done / ((days * habit.perWeek) / 7)) }
}
