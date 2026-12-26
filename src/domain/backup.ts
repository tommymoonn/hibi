import type { JournalData } from './journal.svelte'
import { formatJournal, parseJournal } from './storage'

/** Hands the browser a file holding everything. */
export function downloadBackup(journal: JournalData, date: Date) {
  const file = new Blob([formatJournal(journal)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `hibi-${date.toLocaleDateString('sv')}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

/** Null when the file isn't one of ours. */
export const readBackup = async (file: File) => parseJournal(await file.text())
