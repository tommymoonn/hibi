import { Journal } from '../domain/journal.svelte'
import {
  formatJournal,
  KEY,
  onJournalWritten,
  readJournal,
  writeJournal,
} from '../domain/storage'
import { recall } from './preference'
import { toast } from './toast.svelte'

const SAVE_DELAY = 200

const saved = readJournal()

export const journal = new Journal(saved ?? { trackers: [] })
if (!saved) journal.addTracker('Everyday')
if (!saved && recall(KEY)) {
  toast.warn('Your saved list couldn’t be read. A copy was kept.')
}

/** Whether the browser refused the last change. */
export const saving = $state({ hasFailed: false })

/** Saves every change, and follows changes made in other tabs. */
export function syncJournal() {
  let written = saved && formatJournal(saved)
  let timer: number | undefined

  function save() {
    clearTimeout(timer)
    timer = undefined
    const text = formatJournal(journal.toJSON())
    try {
      if (text !== written) writeJournal(text)
      written = text
      saving.hasFailed = false
    } catch {
      saving.hasFailed = true
      toast.warn('This browser can’t save changes')
    }
  }

  $effect(() => {
    journal.toJSON()
    // Not put off by the next change, or a long note would wait for its end.
    timer ??= window.setTimeout(save, SAVE_DELAY)
  })

  $effect(() => {
    // A phone may never say more than that the page is out of sight.
    addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', save)
    const stopListening = onJournalWritten((data) => {
      journal.replace(data)
      written = formatJournal(journal.toJSON())
    })
    return () => {
      removeEventListener('pagehide', save)
      document.removeEventListener('visibilitychange', save)
      stopListening()
    }
  })
}
