import { type Day, weekOf, weekStart } from './day'
import type { Habit } from './journal.svelte'

export interface Run {
  length: number
  unit: 'day' | 'week'
}

export interface DatedRun extends Run {
  from: Day
  to: Day
  /** The day or week under way may yet add to it. */
  isCurrent: boolean
}

/** 1 day, or 12 weeks. */
export const runLength = ({ length, unit }: Run) =>
  `${length} ${unit}${length === 1 ? '' : 's'}`

/** How many days a run covers, to compare days with weeks. */
export const runSpan = ({ length, unit }: Run) =>
  unit === 'day' ? length : length * 7

const unitOn = (habit: Habit, day: Day): Run['unit'] =>
  habit.planOn(day).perWeek === 7 ? 'day' : 'week'

/**
 * What runs are made of. A daily plan runs in days; any other runs in weeks that
 * met it, so a planned day off never breaks it. Each week goes by the plan it
 * had, so a habit whose plan has changed may have runs of both.
 */
function milestones(habit: Habit): Record<Run['unit'], ReadonlySet<number>> {
  const days = new Set<Day>()
  const ticks = new Map<number, number>()
  for (const day of habit.days) {
    if (unitOn(habit, day) === 'day') {
      days.add(day)
    } else {
      const week = weekOf(day)
      ticks.set(week, (ticks.get(week) ?? 0) + 1)
    }
  }
  const weeks = new Set<number>()
  for (const [week, count] of ticks) {
    if (count >= habit.planOn(weekStart(week)).perWeek) weeks.add(week)
  }
  return { day: days, week: weeks }
}

/** The run up to now. A day or week still under way doesn't end it. */
export function currentRun(habit: Habit, today: Day): Run {
  const unit = unitOn(habit, today)
  if (habit.isRetired) return { length: 0, unit }
  const reached = milestones(habit)[unit]
  const now = unit === 'day' ? today : weekOf(today)
  const end = reached.has(now) ? now : now - 1
  let length = 0
  while (reached.has(end - length)) length++
  return { length, unit }
}

function* stretches(habit: Habit) {
  const reached = milestones(habit)
  for (const unit of ['day', 'week'] as const) {
    for (const start of reached[unit]) {
      if (reached[unit].has(start - 1)) continue
      let length = 1
      while (reached[unit].has(start + length)) length++
      yield { start, length, unit }
    }
  }
}

export function bestRun(habit: Habit): Run {
  let best: Run = { length: 0, unit: habit.perWeek === 7 ? 'day' : 'week' }
  for (const { length, unit } of stretches(habit)) {
    const run = { length, unit }
    if (runSpan(run) > runSpan(best)) best = run
  }
  return best
}

/** Every run there has been, longest first, then latest. */
export function allRuns(habit: Habit, today: Day): DatedRun[] {
  const unitNow = habit.isRetired ? null : unitOn(habit, today)
  return Array.from(stretches(habit), ({ start, length, unit }) => {
    const end = start + length
    const isDaily = unit === 'day'
    return {
      length,
      unit,
      from: isDaily ? start : weekStart(start),
      to: isDaily ? end - 1 : Math.min(today, weekStart(end) - 1),
      isCurrent: unit === unitNow && end >= (isDaily ? today : weekOf(today)),
    }
  }).sort((a, b) => runSpan(b) - runSpan(a) || b.to - a.to)
}

/** The day it was added, or an earlier tick. */
export function firstDay(habit: Habit, today: Day) {
  // It can begin “tomorrow”, after flying west.
  let first = Math.min(habit.since, today)
  for (const day of habit.days) first = Math.min(first, day)
  return first
}

/**
 * How much of the plan was kept over the last `period` days, from 0 to 1. A
 * habit younger than the period is only measured since it began, and each day
 * goes by the plan it had. A daily habit isn't behind until today is over.
 */
export function planKept(habit: Habit, today: Day, period: number) {
  let done = 0
  for (const day of habit.days) {
    if (day <= today && day > today - period) done++
  }
  let days = 0
  const first = Math.max(firstDay(habit, today), today - period + 1)
  for (let day = first; day <= today; day++) {
    const { perWeek } = habit.planOn(day)
    if (day < today || perWeek < 7 || habit.isDone(day)) days += perWeek
  }
  const plan = days / 7
  return {
    done,
    planned: Math.max(1, Math.round(plan)),
    share: plan ? Math.min(1, done / plan) : 0,
  }
}

/** Ticks and plan in each of the last weeks, ending with this one. */
export function weeklyTicks(habit: Habit, today: Day, weeks: number) {
  const first = weekOf(today) - weeks + 1
  return Array.from({ length: weeks }, (_, i) => {
    const monday = weekStart(first + i)
    let done = 0
    for (let d = monday; d < monday + 7; d++) if (habit.isDone(d)) done++
    return { monday, done, planned: habit.planOn(monday).perWeek }
  })
}

/**
 * How many of each weekday were ticked, in the order weeks run. A day off only
 * counts if it was ticked.
 */
export function weekdayShares(habit: Habit, today: Day, period: number) {
  const weekdays = Array.from({ length: 7 }, () => ({ done: 0, all: 0 }))
  const first = Math.max(firstDay(habit, today), today - period + 1)
  for (let day = first; day <= today; day++) {
    // It was retired.
    if (!habit.planOn(day).perWeek) continue
    if (habit.isDayOff(day) && !habit.isDone(day)) continue
    const weekday = weekdays[day - weekStart(weekOf(day))]!
    weekday.all++
    if (habit.isDone(day)) weekday.done++
  }
  return weekdays.map(({ done, all }) => ({
    done,
    all,
    share: all ? done / all : 0,
  }))
}
