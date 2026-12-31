import { flushSync } from 'svelte'
import { MediaQuery } from 'svelte/reactivity'
import { Habit, Measure } from '../../domain/journal.svelte'
import { journal } from '../../state/journal.svelte'
import { screen } from '../../state/screen.svelte'

type Choice = Habit | Measure | 'measures' | null

/** What the stats are about: a habit, a measure, or all of either. */
class Stats {
  /** Room for the list and a habit side by side. */
  #isWide = new MediaQuery('width >= 62rem', true)
  /** Null for all habits, undefined before anything is chosen. */
  #choice: Choice | undefined = $state.raw(undefined)

  /** In the order they're listed. */
  #all: Choice[] = $derived([
    null,
    ...journal.everyHabit,
    ...(journal.everyMeasure.length
      ? (['measures', ...journal.measures, ...journal.retiredMeasures] as const)
      : []),
  ])

  /** Null for all habits. */
  current: Choice = $derived.by(() => {
    if (this.#choice === undefined) {
      return this.#isWide.current ? (journal.habits[0] ?? null) : null
    }
    return this.#all.includes(this.#choice) ? this.#choice : null
  })
  habit = $derived(this.current instanceof Habit ? this.current : null)
  measure = $derived(this.current instanceof Measure ? this.current : null)

  show(choice: Choice) {
    this.#choice = choice
    // On a phone this is another screen, so it starts at its top.
    flushSync()
    if (!this.#isWide.current) screen.scroller?.scrollTo({ top: 0 })
  }

  move(step: 1 | -1) {
    const all = this.#all
    const index = all.indexOf(this.current) + step
    this.show(all[(index + all.length) % all.length] ?? null)
  }
}

export const stats = new Stats()
