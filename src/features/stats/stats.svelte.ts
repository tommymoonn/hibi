import { flushSync } from 'svelte'
import { MediaQuery } from 'svelte/reactivity'
import type { Habit } from '../../domain/journal.svelte'
import { journal } from '../../state/journal.svelte'
import { screen } from '../../state/screen.svelte'

/** Which habit the stats are about, or all of them. */
class Stats {
  /** Room for the list and a habit side by side. */
  #isWide = new MediaQuery('width >= 62rem', true)
  /** Null for all of them, undefined before anything is chosen. */
  #choice: Habit | null | undefined = $state.raw(undefined)

  /** Null for all of them. */
  habit = $derived.by(() => {
    const { habits, everyHabit } = journal
    if (this.#choice === undefined) {
      return this.#isWide.current ? (habits[0] ?? null) : null
    }
    return everyHabit.find((habit) => habit === this.#choice) ?? null
  })

  show(habit: Habit | null) {
    this.#choice = habit
    // On a phone this is another screen, so it starts at its top.
    flushSync()
    if (!this.#isWide.current) screen.scroller?.scrollTo({ top: 0 })
  }

  move(step: 1 | -1) {
    const all = [null, ...journal.everyHabit]
    const index = all.indexOf(this.habit) + step
    this.show(all[(index + all.length) % all.length] ?? null)
  }
}

export const stats = new Stats()
