import { nextColor, type TrackerColor } from './colors'
import type { Day } from './day'
import { guessIcon, type TrackerIcon } from './icons'

export interface HabitData {
  name: string
  perWeek: number
  since: Day
  days: Day[]
  notes: [Day, string][]
}

export interface TrackerData {
  name: string
  color: TrackerColor
  icon: TrackerIcon
  habits: HabitData[]
}

export interface JournalData {
  isExample: boolean
  trackers: TrackerData[]
}

/** Puts back what an action removed. */
export type Undo = () => void

export class Habit {
  name = $state('')
  /** The plan, in days a week. */
  perWeek = $state(7)
  /** The day it was created. */
  readonly since: Day

  // Replaced on every change, never edited in place: reads stay as fast as a
  // plain Set, and a change only touches what shows this habit.
  #days: ReadonlySet<Day> = $state.raw(new Set())
  #notes: ReadonlyMap<Day, string> = $state.raw(new Map())

  constructor(data: Omit<HabitData, 'days' | 'notes'> & Partial<HabitData>) {
    this.name = data.name
    this.perWeek = data.perWeek
    this.since = data.since
    this.#days = new Set(data.days)
    this.#notes = new Map(data.notes)
  }

  get days() {
    return this.#days
  }

  get notes() {
    return this.#notes
  }

  isDone(day: Day) {
    return this.#days.has(day)
  }

  toggle(day: Day) {
    const days = new Set(this.#days)
    if (!days.delete(day)) days.add(day)
    this.#days = days
  }

  /** An empty note is no note. */
  setNote(day: Day, text: string) {
    const notes = new Map(this.#notes)
    if (text.trim()) notes.set(day, text)
    else notes.delete(day)
    this.#notes = notes
  }

  toJSON(): HabitData {
    return {
      name: this.name,
      perWeek: this.perWeek,
      since: this.since,
      days: [...this.#days],
      notes: [...this.#notes],
    }
  }
}

export class Tracker {
  name = $state('')
  color: TrackerColor = $state('blue')
  icon: TrackerIcon = $state.raw(guessIcon(''))
  habits: Habit[] = $state([])

  constructor(data: TrackerData) {
    this.name = data.name
    this.color = data.color
    this.icon = data.icon
    this.habits = data.habits.map((habit) => new Habit(habit))
  }

  /** Every habit in it is ticked. An empty tracker is never done. */
  isDone(day: Day) {
    return (
      this.habits.length > 0 && this.habits.every((habit) => habit.isDone(day))
    )
  }

  toJSON(): TrackerData {
    return {
      name: this.name,
      color: this.color,
      icon: this.icon,
      habits: this.habits.map((habit) => habit.toJSON()),
    }
  }
}

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** Everything the user keeps: trackers hold habits, a habit is done or it isn't. */
export class Journal {
  trackers: Tracker[] = $state([])
  isExample = $state(false)
  habits = $derived(this.trackers.flatMap((tracker) => tracker.habits))

  constructor(data: JournalData) {
    this.replace(data)
  }

  replace(data: JournalData) {
    this.trackers = data.trackers.map((tracker) => new Tracker(tracker))
    this.isExample = data.isExample
  }

  isDone(day: Day) {
    return (
      this.habits.length > 0 && this.habits.every((habit) => habit.isDone(day))
    )
  }

  trackerOf(habit: Habit) {
    return this.trackers.find((tracker) => tracker.habits.includes(habit))
  }

  findTracker(name: string) {
    return this.trackers.find((tracker) => sameName(tracker.name, name))
  }

  /** The next or previous tracker, coming round at the ends. */
  trackerBeside(tracker: Tracker, step: 1 | -1) {
    const { trackers } = this
    const index = trackers.indexOf(tracker) + step
    return trackers[(index + trackers.length) % trackers.length]!
  }

  addTracker(name: string) {
    const tracker = new Tracker({
      name: name.trim().slice(0, 28),
      color: nextColor(this.trackers.map(({ color }) => color)),
      icon: guessIcon(name),
      habits: [],
    })
    this.trackers.push(tracker)
    return tracker
  }

  moveTracker(tracker: Tracker, by: 1 | -1) {
    const from = this.trackers.indexOf(tracker)
    this.trackers.splice(from, 1)
    this.trackers.splice(from + by, 0, tracker)
  }

  moveHabit(habit: Habit, to: Tracker) {
    const from = this.trackerOf(habit)
    if (!from || from === to) return
    from.habits.splice(from.habits.indexOf(habit), 1)
    to.habits.push(habit)
  }

  removeTracker(tracker: Tracker): Undo {
    return remove(this.trackers, tracker)
  }

  removeHabit(habit: Habit): Undo {
    const tracker = this.trackerOf(habit)
    return tracker ? remove(tracker.habits, habit) : () => undefined
  }

  /** Drops the example habits and leaves one empty tracker to start in. */
  clearExamples(): Undo {
    const { trackers } = this
    this.trackers = []
    this.isExample = false
    this.addTracker('Everyday')
    return () => {
      this.trackers = trackers
      this.isExample = true
    }
  }

  toJSON(): JournalData {
    return {
      isExample: this.isExample,
      trackers: this.trackers.map((tracker) => tracker.toJSON()),
    }
  }
}

function remove<T>(list: T[], item: T): Undo {
  const index = list.indexOf(item)
  list.splice(index, 1)
  return () => list.splice(index, 0, item)
}
