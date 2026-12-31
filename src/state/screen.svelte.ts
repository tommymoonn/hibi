import { flushSync } from 'svelte'
import type { Day } from '../domain/day'
import type { Habit, Measure, Tracker } from '../domain/journal.svelte'
import { glide, turn, withoutMotion } from '../motion'
import { clock } from './clock.svelte'
import { Writing } from './writing.svelte'

export type Tab = 'list' | 'stats' | 'notes'

export type DialogRequest =
  | { kind: 'habit'; habit: Habit }
  | { kind: 'tracker'; tracker: Tracker }
  | { kind: 'measure'; measure: Measure }

/** Where the user is: which view, which day, and what is open on top. */
class Screen {
  tab: Tab = $state('list')
  /** A day looked back at stays put when the day ends. Today doesn't. */
  #pastDay: Day | null = $state(null)
  day = $derived(this.#pastDay ?? clock.today)
  daysBack = $derived(clock.today - this.day)
  dialog: DialogRequest | null = $state.raw(null)
  /** Asking whether to delete what the dialog is about. */
  isDeleting = $state(false)
  /** Whether there are settings to go back to. */
  hasSettings = $state(false)
  note: Writing | null = $state.raw(null)

  /** What scrolls. Dialogs open over it, so it never has to be locked. */
  scroller: HTMLElement | null = $state.raw(null)

  isToday = $derived(this.daysBack <= 0)
  /** Hibi's own settings are open. */
  hasPreferences = $state(false)
  isCovered = $derived(!!this.dialog || !!this.note || this.hasPreferences)

  #scroll: Record<Tab, number> = { list: 0, stats: 0, notes: 0 }

  openSettings(dialog: DialogRequest) {
    this.dialog = dialog
    this.isDeleting = false
    this.hasSettings = true
  }

  /** From its settings, or for something else straight away. */
  askToDelete(dialog?: DialogRequest) {
    if (dialog) {
      this.dialog = dialog
      this.hasSettings = false
    }
    this.isDeleting = true
  }

  /** Out of the question to the settings it came from, then out of those. */
  back() {
    if (this.dialog && this.isDeleting && this.hasSettings) {
      this.isDeleting = false
    } else this.dialog = null
  }

  openNote(habit: Habit, day: Day) {
    this.note = new Writing(habit, day)
  }

  closeNote(isRemoving = false) {
    const { note } = this
    if (!note) return
    note.finish(isRemoving)
    glide(() => (this.note = null))
  }

  /** Rows only make room once a note closes, never while it's written. */
  noteOf(habit: Habit, day: Day) {
    const { note } = this
    const isOpen = note?.habit === habit && note.day === day
    return isOpen ? note.before : habit.notes.get(day)
  }

  /** Newest first. */
  notesOf(habit: Habit): [Day, string][] {
    const days = new Set(habit.notes.keys())
    if (this.note?.habit === habit) days.add(this.note.day)
    return [...days]
      .sort((a, b) => b - a)
      .flatMap((day): [Day, string][] => {
        const note = this.noteOf(habit, day)
        return note ? [[day, note]] : []
      })
  }

  /** Each view keeps its own scroll position. */
  showTab(tab: Tab) {
    if (tab === this.tab) return
    const { scroller } = this
    if (scroller) this.#scroll[this.tab] = scroller.scrollTop
    this.tab = tab
    flushSync()
    if (scroller) scroller.scrollTop = this.#scroll[tab]
  }

  /** Earlier days are further back. Every tick changes at once, so none animate. */
  showDay(daysBack: number) {
    const before = this.day
    withoutMotion(() => {
      this.#pastDay = daysBack > 0 ? clock.today - daysBack : null
    })
    if (this.day !== before) turn(this.day < before ? -1 : 1)
  }
}

export const screen = new Screen()
