import { nextColor } from './colors'
import { type Day, weekOf } from './day'
import { guessIcon } from './icons'
import type { JournalData, TrackerData } from './journal.svelte'

const SPAN = 400

/** Name, days a week, and how likely it is to be ticked on any one day. */
const examples: Record<string, [string, number, number][]> = {
  Body: [
    ['Drink water', 7, 0.66],
    ['Morning run', 4, 0.36],
    ['In bed by eleven', 6, 0.62],
  ],
  Head: [
    ['Read', 6, 0.58],
    ['Practise Portuguese', 5, 0.48],
  ],
  Studio: [['Sketch something', 3, 0.26]],
  'House rules': [
    ['No cigarettes', 7, 0.92],
    ['Call home', 2, 0.2],
  ],
}

const doneToday = ['Morning run', 'No cigarettes']

const notes: [habit: string, daysAgo: number, text: string][] = [
  ['Morning run', 0, 'Cold and slow, went anyway'],
  ['Practise Portuguese', 1, 'Finally got the past tense'],
  ['Read', 3, 'Started The Waves'],
  ['In bed by eleven', 4, 'Train got in late'],
  ['No cigarettes', 6, 'Party. Held out.'],
  ['Call home', 6, 'Dad’s knee is better'],
  ['Sketch something', 7, 'Drew the kitchen window'],
]

/** Mulberry32: the same seed always gives the same history. */
function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/** A year of made-up habits, so the first visit shows what the app does. */
export function exampleJournal(today: Day): JournalData {
  const random = seededRandom(20261)

  function history(habit: string, chance: number) {
    const days: Day[] = []
    for (let day = today - SPAN; day < today; day++) {
      const mood = 0.12 * Math.sin(weekOf(day) / 4 + habit.length)
      const momentum = days.at(-1) === day - 1 ? 0.07 : -0.06
      const progress = (150 - (today - day)) / 2600
      if (random() < chance + mood + momentum + progress) days.push(day)
    }
    if (doneToday.includes(habit)) days.push(today)
    return days
  }

  const trackers: TrackerData[] = []
  for (const [name, habits] of Object.entries(examples)) {
    trackers.push({
      name,
      color: nextColor(trackers.map(({ color }) => color)),
      icon: guessIcon(name),
      habits: habits.map(([habit, perWeek, chance]) => ({
        name: habit,
        perWeek,
        since: today - SPAN,
        days: history(habit, chance),
        notes: notes
          .filter(([name]) => name === habit)
          .map(([, daysAgo, text]) => [today - daysAgo, text]),
      })),
    })
  }
  return { isExample: true, trackers }
}
