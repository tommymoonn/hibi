/**
 * The first line of a note, for where there's only room for one. Links lose the
 * part that says nothing.
 */
export function firstLine(note: string) {
  const [line = '', ...rest] = tidyNote(note).split('\n')
  const text = line.replace(/https?:\/\/(www\.)?/g, '')
  return rest.length ? `${text} …` : text
}

/** For reading: without the empty lines. */
export const tidyNote = (note: string) => note.trim().replace(/\n\s*\n/g, '\n')
