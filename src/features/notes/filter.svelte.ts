import type { Habit } from '../../domain/journal.svelte'
import { journal } from '../../state/journal.svelte'

/** What the notes are narrowed down to. */
class Filter {
  query = $state('')
  #habit: Habit | null = $state.raw(null)

  /** Null for all of them. */
  get habit() {
    return this.#habit && journal.everyHabit.includes(this.#habit)
      ? this.#habit
      : null
  }

  set habit(habit: Habit | null) {
    this.#habit = habit
  }

  clear() {
    this.query = ''
    this.#habit = null
  }
}

export const filter = new Filter()
