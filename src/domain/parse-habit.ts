export interface HabitDraft {
  name: string
  /** Days a week. */
  perWeek: number
  /** The tracker named after a #, if there is one. */
  trackerName?: string
}

const numberWords = ['one', 'two', 'three', 'four', 'five', 'six', 'seven']

/** How often, as people write it. Matched against text padded with spaces. */
const cadences: [pattern: RegExp, perWeek: (count: string) => number][] = [
  [/\s(every day|each day)\s/i, () => 7],
  [/\s(on |every )?weekdays?\s/i, () => 5],
  [/\s(on |every )?weekends?\s/i, () => 2],
  [/\sonce a week\s/i, () => 1],
  [/\stwice a week\s/i, () => 2],
  [
    /\s(?<count>\d|one|two|three|four|five|six|seven)\s?(x|times|days)?\s?(a|per|\/)\s?week\s/i,
    (count) => numberWords.indexOf(count.toLowerCase()) + 1 || Number(count),
  ],
  // Only at the end: a “Weekly review” is called that.
  [/\sdaily\s$/i, () => 7],
  [/\sweekly\s$/i, () => 1],
]

const tidy = (text: string) => text.trim().replace(/\s+/g, ' ')

/** Reads a habit from one line, like “Stretch twice a week #Body”. */
export function parseHabit(line: string): HabitDraft {
  let text = ` ${tidy(line)} `
  let trackerName: string | undefined
  let perWeek = 7

  text = text.replace(/\s#([^#]+?)\s*$/, (_, name: string) => {
    trackerName = tidy(name)
    return ' '
  })

  for (const [pattern, read] of cadences) {
    const match = pattern.exec(text)
    if (!match) continue
    perWeek = Math.min(7, Math.max(1, read(match.groups?.count ?? '')))
    text = text.replace(match[0], ' ')
    break
  }

  const name = tidy(text).slice(0, 60)
  return {
    name: name.charAt(0).toUpperCase() + name.slice(1),
    perWeek,
    trackerName,
  }
}

/** “twice a week”, to go in a sentence. */
export function cadence(perWeek: number) {
  if (perWeek === 7) return 'every day'
  if (perWeek === 1) return 'once a week'
  if (perWeek === 2) return 'twice a week'
  return `${perWeek} days a week`
}
