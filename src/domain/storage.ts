import type { JournalData } from './journal.svelte'

const KEY = 'hibi:journal'
const VERSION = 1

interface Stored extends JournalData {
  version: typeof VERSION
}

/** Null when there is nothing saved yet, or nothing this version can read. */
export function parseJournal(text: string | null): JournalData | null {
  if (!text) return null
  try {
    const stored = JSON.parse(text) as Stored
    return stored.version === VERSION && stored.trackers.length ? stored : null
  } catch {
    return null
  }
}

export const formatJournal = (journal: JournalData) =>
  JSON.stringify({ version: VERSION, ...journal } satisfies Stored)

export function readJournal() {
  const text = localStorage.getItem(KEY)
  const journal = parseJournal(text)
  // Never save over something that can't be read: set it aside first.
  if (text && !journal) localStorage.setItem(`${KEY}:unreadable`, text)
  return journal
}

export const writeJournal = (text: string) => localStorage.setItem(KEY, text)

/** Calls back when another tab saves the journal. */
export function onJournalWritten(callback: (journal: JournalData) => void) {
  const listen = (event: StorageEvent) => {
    const journal = event.key === KEY ? parseJournal(event.newValue) : null
    if (journal) callback(journal)
  }
  addEventListener('storage', listen)
  return () => removeEventListener('storage', listen)
}
