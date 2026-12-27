import type {
  HabitData,
  JournalData,
  MeasureData,
  TrackerData,
} from './journal.svelte'

export const KEY = 'hibi:journal'
const VERSION = 1

interface Stored extends JournalData {
  version: typeof VERSION
}

const isHabit = (habit: Partial<HabitData> | null) =>
  typeof habit?.name === 'string' &&
  typeof habit.perWeek === 'number' &&
  typeof habit.since === 'number' &&
  Array.isArray(habit.days) &&
  Array.isArray(habit.notes) &&
  (habit.pastPlans === undefined || Array.isArray(habit.pastPlans))

const isTracker = (tracker: Partial<TrackerData> | null) =>
  typeof tracker?.name === 'string' &&
  Array.isArray(tracker.icon?.node) &&
  Array.isArray(tracker.habits) &&
  tracker.habits.every(isHabit)

const isMeasure = (measure: Partial<MeasureData> | null) =>
  typeof measure?.id === 'string' &&
  typeof measure.name === 'string' &&
  typeof measure.unit === 'string' &&
  Array.isArray(measure.goal) &&
  Array.isArray(measure.entries)

/** Null when there is nothing there, or nothing this version can read. */
export function parseJournal(text: string | null): JournalData | null {
  if (!text) return null
  try {
    const stored = JSON.parse(text) as Stored
    return stored.version === VERSION &&
      stored.trackers.every(isTracker) &&
      (stored.measures ?? []).every(isMeasure)
      ? stored
      : null
  } catch {
    return null
  }
}

export const formatJournal = (journal: JournalData) =>
  JSON.stringify({ version: VERSION, ...journal } satisfies Stored)

export function readJournal() {
  // Some browsers keep nothing, and say so by throwing.
  try {
    const text = localStorage.getItem(KEY)
    const journal = parseJournal(text)
    // Never save over something that can't be read: set it aside first.
    if (text && !journal) localStorage.setItem(`${KEY}:unreadable`, text)
    return journal
  } catch {
    return null
  }
}

export const writeJournal = (text: string) => localStorage.setItem(KEY, text)

/** Calls back when the journal may have been saved by another tab. */
export function onJournalWritten(callback: (journal: JournalData) => void) {
  const listeners = new AbortController()
  const { signal } = listeners
  const read = (text: string | null) => {
    const journal = parseJournal(text)
    if (journal) callback(journal)
  }
  addEventListener(
    'storage',
    (event) => {
      if (event.key === KEY) read(event.newValue)
    },
    { signal },
  )
  // A page brought back whole by the Back button heard nothing while away.
  addEventListener(
    'pageshow',
    (event) => {
      if (event.persisted) read(localStorage.getItem(KEY))
    },
    { signal },
  )
  return () => listeners.abort()
}
