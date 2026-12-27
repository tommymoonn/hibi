import { flushSync } from 'svelte'
import type { Habit, Measure, Tracker } from '../../domain/journal.svelte'
import { type Box, glide } from '../../motion'
import { journal } from '../../state/journal.svelte'
import { liftable, restingBox } from './lift'

/** The space between two trackers on a phone. */
const TRACKER_GAP = 32

interface Held<T> {
  item: T
  /** Its place among the others, not counting itself. */
  index: number
  from: number
  height: number
}

interface HeldHabit extends Held<Habit> {
  /** Between it and the next row. */
  gap: number
  to: Tracker
  home: Tracker
}

/**
 * Its place in a column. Neighbours are judged where they'd be if nothing were
 * held, so that making room never changes the answer. In the column it came
 * from they give way after a small overlap, in any other at their middle.
 */
function placeIn(
  others: Box[],
  held: Box,
  { slot, size, from }: { slot?: number; size: number; from?: number },
) {
  let place = 0
  others.forEach(({ top, height }, i) => {
    const rest = slot !== undefined && i >= slot ? top - size : top
    const overlap = Math.min(40, Math.max(10, height * 0.2))
    const line =
      from === undefined ? height / 2 : i < from ? height - overlap : overlap
    if (held.top > rest + line) place = i + 1
  })
  return place
}

const boxes = (root: ParentNode, selector: string) =>
  [...root.querySelectorAll(`${selector}:not([hidden])`)].map(restingBox)

const outside = (at: number, start: number, size: number) =>
  Math.max(start - at, 0, at - start - size)

function nearest<T>(items: T[], distance: (item: T) => number) {
  const distances = items.map(distance)
  return distances.indexOf(Math.min(...distances))
}

function gridPlace(selector: string, box: Box) {
  return nearest(boxes(document, `:is(${selector}, [data-slot])`), (cell) =>
    Math.hypot(cell.left - box.left, cell.top - box.top),
  )
}

/** The items as they're shown: `null` is the slot, just before `next`. */
function withSlot<T>(items: T[], { item, index }: Held<T>): (T | null)[] {
  const next = items.filter((other) => other !== item)[index]
  const at = next === undefined ? items.length : items.indexOf(next)
  return [...items.slice(0, at), null, ...items.slice(at)]
}

/** What's being carried, and the slot it would drop into. */
class Reorder {
  habit: HeldHabit | null = $state.raw(null)
  tracker: Held<Tracker> | null = $state.raw(null)
  measure: Held<Measure> | null = $state.raw(null)

  measures = $derived(
    this.measure ? withSlot(journal.measures, this.measure) : journal.measures,
  )

  trackers = $derived(
    this.tracker
      ? withSlot(journal.trackers, this.tracker)
      : [...journal.trackers],
  )

  habitsOf(tracker: Tracker): (Habit | null)[] {
    return this.habit?.to === tracker
      ? withSlot(tracker.habits, this.habit)
      : tracker.habits
  }

  measurePreview = $derived.by(() => {
    const held = this.measure
    if (!held) return journal.measures
    return this.measures
      .filter((item) => item !== held.item)
      .map((item) => item ?? held.item)
  })

  /** The habits as they'd be if it were dropped now. */
  previewOf(tracker: Tracker) {
    const { habit } = this
    if (!habit) return tracker.habits
    const habits = tracker.habits.filter((other) => other !== habit.item)
    if (habit.to === tracker) habits.splice(habit.index, 0, habit.item)
    return habits
  }

  liftHabit = (habit: Habit) =>
    liftable({
      onlift: ({ height }, element) => {
        const home = journal.trackerOf(habit)
        if (!home) return
        const from = home.habits.indexOf(habit)
        const gap = parseFloat(getComputedStyle(element).marginBottom)
        flushSync(() => {
          this.habit = {
            item: habit,
            home,
            to: home,
            from,
            index: from,
            height,
            gap,
          }
        })
      },
      onmove: (box) => this.#placeHabit(box),
      onland: () => {
        const { habit } = this
        // A tracker left empty may go, and the rest close up.
        glide(() => {
          if (habit) journal.moveHabit(habit.item, habit.to, habit.index)
          this.habit = null
        })
      },
    })

  liftTracker = (tracker: Tracker) =>
    liftable(
      {
        onlift: ({ height }) => {
          const from = journal.trackers.indexOf(tracker)
          flushSync(() => {
            this.tracker = { item: tracker, from, index: from, height }
          })
        },
        onmove: (box) => this.#placeTracker(box),
        onland: () => {
          const { tracker } = this
          flushSync(() => {
            if (tracker) journal.moveTracker(tracker.item, tracker.index)
            this.tracker = null
          })
        },
      },
      'h2',
    )

  liftMeasure = (measure: Measure, handle?: string) =>
    liftable(
      {
        onlift: ({ height }) => {
          const from = journal.measures.indexOf(measure)
          flushSync(() => {
            this.measure = { item: measure, from, index: from, height }
          })
        },
        onmove: (box) => {
          const held = this.measure
          if (!held) return
          const index = gridPlace('[data-measure]', box)
          if (index !== held.index)
            glide(() => (this.measure = { ...held, index }))
        },
        onland: () => {
          flushSync(() => {
            if (this.measure) journal.moveMeasure(measure, this.measure.index)
            this.measure = null
          })
        },
      },
      handle,
    )

  #placeHabit(box: Box) {
    const { habit } = this
    if (!habit) return
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const sections = [
      ...document.querySelectorAll<HTMLElement>('[data-tracker]'),
    ]
    // The column it's over comes first, however short that column is.
    const nearby = nearest(sections.map(restingBox), (section) => {
      const across = outside(x, section.left, section.width)
      return across * 1000 + outside(y, section.top, section.height)
    })
    const section = sections[nearby]
    const to = journal.trackers.find(
      ({ id }) => id === section?.dataset.tracker,
    )
    if (!to || !section) return
    const index = placeIn(boxes(section, '[data-habit]'), box, {
      slot: to === habit.to ? habit.index : undefined,
      size: habit.height + habit.gap,
      from: to === habit.home ? habit.from : undefined,
    })
    if (to === habit.to && index === habit.index) return
    glide(() => (this.habit = { ...habit, to, index }))
  }

  #placeTracker(box: Box) {
    const { tracker } = this
    if (!tracker) return
    const others = boxes(document, '[data-tracker]')
    const isColumn = others.every(({ left }) => left === others[0]?.left)
    const index =
      isColumn && others.length > 1
        ? placeIn(others, box, {
            slot: tracker.index,
            size: tracker.height + TRACKER_GAP,
            from: tracker.from,
          })
        : gridPlace('[data-tracker]', box)
    if (index === tracker.index) return
    glide(() => (this.tracker = { ...tracker, index }))
  }
}

export const reorder = new Reorder()
