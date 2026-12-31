import { flushSync } from 'svelte'
import type { Plan } from '../../domain/cadence'
import { Habit, type Tracker } from '../../domain/journal.svelte'
import { clock } from '../../state/clock.svelte'
import { input } from '../../state/input.svelte'
import { journal } from '../../state/journal.svelte'
import { screen } from '../../state/screen.svelte'
import { toast } from '../../state/toast.svelte'
import { glide } from '../../motion'

/** What the open field will add: a habit to this tracker, or something new. */
type Adding = Tracker | 'tracker' | 'measure' | null

interface Tick {
  habit: Habit
  /** The largest thing this tick finished. */
  finished: 'habit' | 'tracker' | 'day'
}

const DAILY: Plan = { perWeek: 7 }

const show = (selector: string) =>
  document.querySelector(selector)?.scrollIntoView({ block: 'nearest' })

const focus = (selector: string) =>
  document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })

/** The list's own state: where the keyboard is, and what is being added. */
class List {
  adding: Adding = $state.raw(null)
  /** What's in the open field. It follows the field to another tracker. */
  name = $state('')
  plan: Plan = $state.raw(DAILY)
  unit = $state('')

  /** What was just added or moved, for those who can't see it. */
  news = $state('')

  /** Set for a single update, for the marks that answer it. */
  lastTick: Tick | null = $state.raw(null)

  #cursor: Habit | null = $state.raw(null)

  /** The habit that keys act on. */
  cursor = $derived.by(() => {
    const habits = journal.habitsOn(screen.day)
    if (this.#cursor && habits.includes(this.#cursor)) return this.#cursor
    return habits[0] ?? null
  })

  /** Another tracker already has the name in the field. */
  isTaken = $derived(
    this.adding === 'tracker' && !!journal.findTracker(this.name.trim()),
  )

  // --- The cursor

  moveCursor(step: 1 | -1) {
    const habits = journal.habitsOn(screen.day)
    if (!this.cursor) return
    const index = habits.indexOf(this.cursor) + step
    this.#cursor = habits[(index + habits.length) % habits.length]!
    this.focusCursor()
  }

  /** Moves a habit up or down, or its tracker sideways. */
  carry(habit: Habit, key: string) {
    const tracker = journal.trackerOf(habit)
    if (!tracker || habit.isRetired) return
    const { trackers } = journal
    const column = trackers.indexOf(tracker)
    const step = key === 'up' || key === 'left' ? -1 : 1

    if (key === 'left' || key === 'right') {
      const place = column + step
      if (!trackers[place]) return
      glide(() => journal.moveTracker(tracker, place))
      this.news = `${tracker.name}, ${place + 1} of ${trackers.length}`
    } else {
      const place = tracker.habits.indexOf(habit) + step
      const isInside = place >= 0 && place < tracker.habits.length
      const to = isInside ? tracker : trackers[column + step]
      if (!to) return
      // Out of the top of one tracker is into the end of the one before.
      const end = step < 0 ? to.habits.length : 0
      glide(() => journal.moveHabit(habit, to, isInside ? place : end))
      this.news = `${habit.name}, ${to.habits.indexOf(habit) + 1} of ${to.habits.length} in ${to.name}`
    }
    this.focusCursor()
  }

  /** Puts keyboard focus on the cursor's row, scrolling the least it can. */
  focusCursor() {
    if (input.mode !== 'keys') return
    flushSync()
    focus('[data-cursor] [role=checkbox]')
    show('[data-cursor]')
  }

  /** After something goes, so the keyboard isn't left nowhere. */
  keepFocus() {
    if (input.mode !== 'keys') return
    if (screen.tab === 'list' && this.cursor) this.focusCursor()
    else focus('h1')
  }

  toggle(habit: Habit) {
    const { day } = screen
    const tracker = journal.trackerOf(habit)
    const wasTrackerDone = tracker?.isDone(day)
    const wasDayDone = journal.isDone(day)
    this.#cursor = habit
    habit.toggle(day)
    if (!habit.isDone(day)) return

    let finished: Tick['finished'] = 'habit'
    if (!wasDayDone && journal.isDone(day)) finished = 'day'
    else if (!wasTrackerDone && tracker?.isDone(day)) finished = 'tracker'
    this.lastTick = { habit, finished }
    flushSync()
    this.lastTick = null
    if (habit.opensNote && !habit.notes.has(day)) screen.openNote(habit, day)
  }

  // --- Adding

  /** Opens the field in a tracker, by default the one the cursor is in. */
  addHabit(tracker = this.cursor && journal.trackerOf(this.cursor)) {
    const target = tracker ?? journal.trackers[0]
    if (target) this.#open(target)
    else this.addTracker()
  }

  addTracker() {
    this.#open('tracker')
  }

  addMeasure() {
    this.#open('measure')
  }

  #open(adding: Adding) {
    if (adding === this.adding) return
    this.leave()
    this.adding = adding
    this.#reset()
    flushSync()
    show('[data-adding]')
  }

  #reset() {
    this.name = ''
    this.plan = DAILY
    this.unit = ''
  }

  /** Takes the open field, and what's in it, to the next tracker. */
  moveField(step: 1 | -1) {
    if (!this.adding || typeof this.adding === 'string') return
    this.adding = journal.trackerBeside(this.adding, step)
    flushSync()
    show('[data-adding]')
  }

  /** Adds what's in the field, and leaves it open for the next one. */
  submit() {
    const name = this.name.trim()
    if (!name || this.isTaken) return
    const { adding } = this

    if (adding === 'tracker') {
      glide(
        () => {
          this.adding = journal.addTracker(name)
          this.#reset()
        },
        () => show('[data-adding]'),
      )
    } else if (adding === 'measure') {
      this.leave()
      // On to its first number.
      const fields = document.querySelectorAll<HTMLElement>(
        '[data-measure] input',
      )
      fields[fields.length - 1]?.focus({ preventScroll: true })
    } else if (adding) {
      glide(
        () => {
          this.#add(name, adding)
          this.#reset()
        },
        () => show('[data-adding]'),
      )
    }
  }

  #add(name: string, tracker: Tracker) {
    const habit = new Habit({
      name,
      ...this.plan,
      since: clock.today,
      days: [],
      notes: [],
    })
    tracker.insert(habit)
    this.#cursor = habit
    this.news = `${name} added to ${tracker.name}`
  }

  /** Clicking away keeps what was typed: nobody means to throw it out. */
  leave() {
    const name = this.name.trim()
    const { adding, isTaken } = this
    if (!adding) return
    if (isTaken) {
      toast.warn(`You already have a tracker called ${name}`)
    }
    glide(() => {
      if (name && adding === 'tracker' && !isTaken) journal.addTracker(name)
      else if (name && adding === 'measure') {
        journal.addMeasure(name, this.unit)
      } else if (name && typeof adding !== 'string') this.#add(name, adding)
      this.adding = null
      this.#reset()
    })
  }

  close() {
    this.adding = null
    this.#reset()
    this.focusCursor()
  }
}

export const list = new List()
