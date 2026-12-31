import { nextColor, type TrackerColor } from './colors'
import type { Plan } from './cadence'
import { type Day, mondayOf, weekdayOf } from './day'
import { guessIcon, type TrackerIcon } from './icons'

export interface HabitData {
  /** Missing from journals saved before ids. */
  id?: string
  name: string
  perWeek: number
  /** From Monday at 0. Missing when any day will do. */
  weekdays?: readonly number[]
  /** Ticking it opens its note. */
  opensNote?: boolean
  /** Missing until a plan changes. */
  pastPlans?: PastPlan[]
  since: Day
  /** Its last day on the list. Missing while it's still there. */
  retiredOn?: Day
  days: Day[]
  notes: [Day, string][]
}

/** An earlier plan, and the first day of the week the next one began. */
export type PastPlan = [
  until: Day,
  perWeek: number,
  weekdays?: readonly number[],
]

export interface TrackerData {
  id?: string
  name: string
  color: TrackerColor
  icon: TrackerIcon
  habits: HabitData[]
}

export interface MeasureData {
  id: string
  name: string
  unit: string
  /** One number to reach, or two to stay between. A null isn't filled in yet. */
  goal: (number | null)[]
  retiredOn?: Day
  entries: [Day, number][]
}

export interface JournalData {
  trackers: TrackerData[]
  /** Missing from journals saved before measures. */
  measures?: MeasureData[]
}

/** Puts back what an action removed. */
export type Undo = () => void

const newId = () => Math.random().toString(36).slice(2, 10)

/**
 * The same things as before where they still exist, brought up to date, so that
 * whatever is open on one of them stays open on it.
 */
function reload<T extends { id: string; load(data: D): void }, D>(
  known: T[],
  data: (D & { id?: string })[],
  create: (data: D) => T,
) {
  return data.map((item) => {
    const same = known.find(({ id }) => id === item.id)
    same?.load(item)
    return same ?? create(item)
  })
}

export class Habit {
  readonly id: string
  name = $state('')
  /** The plan, in days a week. */
  perWeek = $state(7)
  weekdays: readonly number[] | undefined = $state.raw()
  opensNote = $state(false)
  /** The day it was created. */
  since: Day = 0
  retiredOn: Day | undefined = $state()

  // Replaced on every change, never edited in place: reads stay as fast as a
  // plain Set, and a change only touches what shows this habit.
  #days: ReadonlySet<Day> = $state.raw(new Set())
  #notes: ReadonlyMap<Day, string> = $state.raw(new Map())
  /** Oldest first. */
  #pastPlans: readonly PastPlan[] = $state.raw([])

  constructor(data: HabitData) {
    this.id = data.id ?? newId()
    this.load(data)
  }

  load(data: HabitData) {
    this.name = data.name
    this.perWeek = data.perWeek
    this.weekdays = data.weekdays
    this.opensNote = data.opensNote ?? false
    this.since = data.since
    this.retiredOn = data.retiredOn
    this.#pastPlans = data.pastPlans ?? []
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

  get isRetired() {
    return this.retiredOn !== undefined
  }

  /** Today, or the last day it was on the list. */
  lastDay(today: Day) {
    return this.retiredOn ?? today
  }

  /** The plan as it was on that day. None while it was retired. */
  planOn(day: Day): Plan {
    const past = this.#pastPlans.find(([until]) => day < until)
    return past ? { perWeek: past[1], weekdays: past[2] } : this.plan
  }

  get plan(): Plan {
    return { perWeek: this.perWeek, weekdays: this.weekdays }
  }

  /** Its plan names its days, and this isn't one. */
  isDayOff(day: Day) {
    const { weekdays } = this.planOn(day)
    return !!weekdays && !weekdays.includes(weekdayOf(day))
  }

  /** Counts from this week on. Earlier weeks keep the plan they had. */
  setPlan({ perWeek, weekdays }: Plan, today: Day) {
    const monday = mondayOf(today)
    const hasChanged = this.#pastPlans.at(-1)?.[0] === monday
    if (this.since < monday && !hasChanged) {
      this.#pastPlans = [
        ...this.#pastPlans,
        [monday, this.perWeek, this.weekdays],
      ]
    }
    this.perWeek = perWeek
    this.weekdays = weekdays
  }

  /** Back on the list. The whole weeks it was away had no plan. */
  bringBack(today: Day) {
    if (this.retiredOn === undefined) return
    const left = mondayOf(this.retiredOn) + 7
    const back = mondayOf(today)
    if (left < back) {
      const plan: PastPlan = [left, this.perWeek, this.weekdays]
      this.#pastPlans = [...this.#pastPlans, plan, [back, 0]]
    }
    this.retiredOn = undefined
  }

  /** The week's plan was met before this day. */
  isMet(day: Day) {
    let ticks = 0
    for (let d = mondayOf(day); d < day; d++) if (this.isDone(d)) ticks++
    const { perWeek } = this.planOn(day)
    return perWeek > 0 && ticks >= perWeek
  }

  /** Nothing left to do: ticked, a day off, or the week's plan is met. */
  isSettled(day: Day) {
    return this.isDone(day) || this.isDayOff(day) || this.isMet(day)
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
      id: this.id,
      name: this.name,
      perWeek: this.perWeek,
      weekdays: this.weekdays,
      opensNote: this.opensNote,
      pastPlans: [...this.#pastPlans],
      since: this.since,
      retiredOn: this.retiredOn,
      days: [...this.#days],
      notes: [...this.#notes],
    }
  }
}

export class Tracker {
  readonly id: string
  name = $state('')
  color: TrackerColor = $state('blue')
  icon: TrackerIcon = $state.raw(guessIcon(''))
  /** Those that are retired keep their place among the others. */
  everyHabit: Habit[] = $state([])
  /** The ones on the list. */
  habits = $derived(this.everyHabit.filter((habit) => !habit.isRetired))

  /** Those it had on a past day, and has retired since. */
  retiredAfter(day: Day) {
    return this.everyHabit.filter(({ retiredOn }) => day < (retiredOn ?? day))
  }

  habitsOn(day: Day) {
    return [...this.habits, ...this.retiredAfter(day)]
  }

  constructor(data: TrackerData) {
    this.id = data.id ?? newId()
    this.load(data)
  }

  load(data: TrackerData, known = this.everyHabit) {
    this.name = data.name
    this.color = data.color
    this.icon = data.icon
    this.everyHabit = reload(known, data.habits, (habit) => new Habit(habit))
  }

  /** At a place counted among the habits on the list, or at the end. */
  insert(habit: Habit, place = Infinity) {
    const next = this.habits[place]
    const index = next ? this.everyHabit.indexOf(next) : Infinity
    this.everyHabit.splice(index, 0, habit)
  }

  /** Nothing in it is left to do. An empty tracker is never done. */
  isDone(day: Day) {
    return isAllSettled(this.habitsOn(day), day)
  }

  toJSON(): TrackerData {
    return {
      id: this.id,
      name: this.name,
      color: this.color,
      icon: this.icon,
      habits: this.everyHabit.map((habit) => habit.toJSON()),
    }
  }
}

/** Something counted or weighed: at most one number a day. */
export class Measure {
  readonly id: string
  name = $state('')
  unit = $state('')
  goal: readonly (number | null)[] = $state.raw([])
  /** The goal once it's filled in, lowest first. */
  target = $derived.by(() => {
    const numbers = this.goal.filter((n) => n !== null)
    return numbers.length === this.goal.length
      ? numbers.sort((a, b) => a - b)
      : []
  })
  retiredOn: Day | undefined = $state()

  #entries: ReadonlyMap<Day, number> = $state.raw(new Map())

  constructor(data: MeasureData) {
    this.id = data.id
    this.load(data)
  }

  load(data: MeasureData) {
    this.name = data.name
    this.unit = data.unit
    this.goal = data.goal
    this.retiredOn = data.retiredOn
    this.#entries = new Map(data.entries)
  }

  get isRetired() {
    return this.retiredOn !== undefined
  }

  bringBack() {
    this.retiredOn = undefined
  }

  get entries() {
    return this.#entries
  }

  on(day: Day) {
    return this.#entries.get(day) ?? null
  }

  /** Null takes the day's number away. */
  enter(day: Day, amount: number | null) {
    const entries = new Map(this.#entries)
    if (amount === null) entries.delete(day)
    else entries.set(day, amount)
    this.#entries = entries
  }

  toJSON(): MeasureData {
    return {
      id: this.id,
      name: this.name,
      unit: this.unit,
      goal: [...this.goal],
      retiredOn: this.retiredOn,
      entries: [...this.#entries],
    }
  }
}

const isAllSettled = (habits: Habit[], day: Day) =>
  habits.length > 0 && habits.every((habit) => habit.isSettled(day))

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/**
 * Everything the user keeps: trackers hold habits, a habit is done or it isn't.
 * Measures are numbers, and never count towards a day being done.
 */
export class Journal {
  trackers: Tracker[] = $state([])
  /** Those that are retired keep their place among the others. */
  everyMeasure: Measure[] = $state([])
  /** The ones on the list. */
  measures = $derived(this.everyMeasure.filter((m) => !m.isRetired))
  retiredMeasures = $derived(this.everyMeasure.filter((m) => m.isRetired))
  /** The ones on the list. */
  habits = $derived(this.trackers.flatMap((tracker) => tracker.habits))
  retired = $derived(
    this.trackers.flatMap(({ everyHabit }) =>
      everyHabit.filter((habit) => habit.isRetired),
    ),
  )
  everyHabit = $derived([...this.habits, ...this.retired])

  constructor(data: JournalData) {
    this.replace(data)
  }

  replace(data: JournalData) {
    const { everyHabit } = this
    const trackers = reload(
      this.trackers,
      data.trackers,
      (tracker) => new Tracker({ ...tracker, habits: [] }),
    )
    // A habit may have moved to another tracker, so look for it in them all.
    trackers.forEach((tracker, i) =>
      tracker.load(data.trackers[i]!, everyHabit),
    )
    this.trackers = trackers
    this.everyMeasure = reload(
      this.everyMeasure,
      data.measures ?? [],
      (measure) => new Measure(measure),
    )
  }

  isDone(day: Day) {
    return isAllSettled(this.habitsOn(day), day)
  }

  /** Those on the list that day, in its order. */
  habitsOn(day: Day) {
    return this.trackers.flatMap((tracker) => tracker.habitsOn(day))
  }

  trackerOf(habit: Habit) {
    return this.trackers.find((tracker) => tracker.everyHabit.includes(habit))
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

  addMeasure(name: string, unit: string) {
    const measure = new Measure({
      id: newId(),
      name: name.trim(),
      unit: unit.trim(),
      goal: [],
      entries: [],
    })
    this.everyMeasure.push(measure)
    return measure
  }

  /** Places are counted without what is moving. */
  moveTracker(tracker: Tracker, place: number) {
    this.trackers.splice(this.trackers.indexOf(tracker), 1)
    this.trackers.splice(place, 0, tracker)
  }

  moveMeasure(measure: Measure, place: number) {
    const all = this.everyMeasure
    const from = all.indexOf(measure)
    if (from === -1) return
    const next = this.measures.filter((other) => other !== measure)[place]
    all.splice(from, 1)
    all.splice(next ? all.indexOf(next) : all.length, 0, measure)
  }

  moveHabit(habit: Habit, to: Tracker, place?: number) {
    const from = this.trackerOf(habit)
    if (!from) return
    from.everyHabit.splice(from.everyHabit.indexOf(habit), 1)
    to.insert(habit, place)
  }

  // All undo into the journal as it is by then: another tab may have changed it.

  removeTracker(tracker: Tracker): Undo {
    const index = this.trackers.indexOf(tracker)
    this.trackers.splice(index, 1)
    return () => putBack(this.trackers, index, tracker)
  }

  removeMeasure(measure: Measure): Undo {
    const index = this.everyMeasure.indexOf(measure)
    this.everyMeasure.splice(index, 1)
    return () => putBack(this.everyMeasure, index, measure)
  }

  removeHabit(habit: Habit): Undo {
    const tracker = this.trackerOf(habit)
    if (!tracker) return () => undefined
    const index = tracker.everyHabit.indexOf(habit)
    tracker.everyHabit.splice(index, 1)
    return () => {
      const home =
        this.trackers.find(({ id }) => id === tracker.id) ?? this.trackers[0]
      if (home) putBack(home.everyHabit, index, habit)
    }
  }

  toJSON(): JournalData {
    return {
      trackers: this.trackers.map((tracker) => tracker.toJSON()),
      measures: this.everyMeasure.map((measure) => measure.toJSON()),
    }
  }
}

function putBack<T extends { id: string }>(list: T[], index: number, item: T) {
  if (!list.some(({ id }) => id === item.id)) list.splice(index, 0, item)
}
