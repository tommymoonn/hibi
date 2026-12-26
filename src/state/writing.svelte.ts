import type { Day } from '../domain/day'
import type { Habit } from '../domain/journal.svelte'

/** A note being written. Every key is kept, so there's nothing to lose. */
export class Writing {
  readonly habit: Habit
  readonly day: Day
  /** What it said on opening. The page shows this until the note closes. */
  readonly before: string | undefined
  #text = $state('')
  /** The new words, while the old ones are being looked at again. */
  #other: string | null = $state(null)

  isChanged = $derived.by(() => this.#text !== (this.before ?? ''))
  canRedo = $derived.by(() => !this.isChanged && this.#other !== null)

  constructor(habit: Habit, day: Day) {
    this.habit = habit
    this.day = day
    this.before = habit.notes.get(day)
    this.#text = this.before ?? ''
  }

  get text() {
    return this.#text
  }

  set text(text: string) {
    this.#text = text
    this.#other = null
    // An emptied note only goes once this closes.
    if (text.trim()) this.habit.setNote(this.day, text)
  }

  /** Back to how it was, and forward again: neither version is thrown out. */
  swap() {
    const next = this.canRedo ? this.#other! : (this.before ?? '')
    const last = this.#text
    this.text = next
    this.#other = this.isChanged ? null : last
  }

  /** An empty note is no note. */
  finish(isRemoving: boolean) {
    if (isRemoving || !this.#text.trim()) this.habit.setNote(this.day, '')
  }
}
