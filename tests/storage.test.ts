import { beforeEach, expect, it, vi } from 'vitest'
import { toDay } from '../src/domain/day'
import { Journal } from '../src/domain/journal.svelte'
import { formatJournal, readJournal, writeJournal } from '../src/domain/storage'

let saved: Map<string, string>

beforeEach(() => {
  saved = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
  })
})

const save = (journal: Journal) => writeJournal(formatJournal(journal.toJSON()))
const open = () => {
  const data = readJournal()
  return data && new Journal(data)
}

/**
 * A journal as the first version saved it. It is already in people's browsers,
 * so this never changes: a new format has to go on reading it.
 */
const FIRST_VERSION =
  '{"version":1,"isExample":false,"trackers":[{"name":"Body","color":"orange","icon":{"name":"sun","node":[["circle",{"cx":"12","cy":"12","r":"4"}]]},"habits":[{"name":"Run","perWeek":3,"since":20800,"days":[20810,20812],"notes":[[20812,"Cold, went anyway"]]}]},{"name":"Head","color":212,"icon":{"name":"sun","node":[]},"habits":[]}]}'

it('opens what the first version saved', () => {
  saved.set('hibi:journal', FIRST_VERSION)
  const journal = open()
  const [body, head] = journal?.trackers ?? []
  const run = body?.habits[0]

  expect([body?.name, body?.color, body?.icon.name]).toEqual([
    'Body',
    'orange',
    'sun',
  ])
  expect([head?.name, head?.color, head?.habits.length]).toEqual([
    'Head',
    212,
    0,
  ])
  expect([run?.name, run?.perWeek, run?.since]).toEqual(['Run', 3, 20800])
  expect([20810, 20811, 20812].map((day) => run?.isDone(day))).toEqual([
    true,
    false,
    true,
  ])
  expect(run?.notes.get(20812)).toBe('Cold, went anyway')
})

it('keeps every kind of change', () => {
  saved.set('hibi:journal', FIRST_VERSION)
  const today = toDay(new Date(2026, 11, 26))
  const before = open()!
  const run = before.trackers[0]!.habits[0]!
  run.toggle(20810)
  run.toggle(today)
  run.setNote(today, '日々 “quoted”\nand a second line')
  run.name = 'Morning run'
  run.perWeek = 5
  before.moveHabit(run, before.trackers[1]!)
  before.addTracker('Garden').color = 90
  save(before)

  const after = open()!
  const moved = after.trackers[1]!.habits[0]!
  expect(after.trackers.map(({ name }) => name)).toEqual([
    'Body',
    'Head',
    'Garden',
  ])
  expect(after.trackers[0]!.habits).toHaveLength(0)
  expect(after.trackers[2]!.color).toBe(90)
  expect([moved.name, moved.perWeek]).toEqual(['Morning run', 5])
  expect([20810, 20812, today].map((day) => moved.isDone(day))).toEqual([
    false,
    true,
    true,
  ])
  expect(moved.notes.get(today)).toBe('日々 “quoted”\nand a second line')
})

it.each([
  ['cut short', FIRST_VERSION.slice(0, -40)],
  ['missing a part', FIRST_VERSION.replace('"habits":[]', '"habit":[]')],
  [
    'missing the numbers of a measure',
    FIRST_VERSION.replace(
      '"trackers":',
      '"measures":[{"id":"a","name":"Weight","unit":"kg","goal":[78]}],"trackers":',
    ),
  ],
  [
    'from a newer version',
    FIRST_VERSION.replace('"version":1', '"version":99'),
  ],
])('never destroys a journal that is %s', (_, text) => {
  saved.set('hibi:journal', text)
  expect(open()).toBeNull()

  // The app starts afresh, and saves as usual.
  const fresh = new Journal({ trackers: [] })
  fresh.addTracker('Everyday')
  save(fresh)
  expect(open()?.trackers[0]?.name).toBe('Everyday')
  expect([...saved.values()]).toContain(text)
})

it('keeps writing to the same habit after another tab saves', () => {
  saved.set('hibi:journal', FIRST_VERSION)
  const here = open()!
  save(here)
  const there = open()!
  there.trackers[0]!.habits[0]!.toggle(20811)
  there.moveHabit(there.trackers[0]!.habits[0]!, there.trackers[1]!)

  // A note is open here when the other tab's journal arrives.
  const run = here.trackers[0]!.habits[0]!
  here.replace(there.toJSON())
  run.setNote(20811, 'Still writing')
  save(here)

  const after = open()!.trackers[1]!.habits[0]!
  expect(after.isDone(20811)).toBe(true)
  expect(after.notes.get(20811)).toBe('Still writing')
})

it('keeps a retired habit and its notes, off the list', () => {
  saved.set('hibi:journal', FIRST_VERSION)
  const before = open()!
  before.habits[0]!.retiredOn = 20820
  save(before)

  const after = open()!
  expect(after.habits).toHaveLength(0)
  expect(after.retired[0]?.notes.get(20812)).toBe('Cold, went anyway')
})

it('keeps measures, their goals and their numbers', () => {
  saved.set('hibi:journal', FIRST_VERSION)
  const before = open()!
  const weight = before.addMeasure('Weight', 'kg')
  weight.goal = [78]
  weight.enter(20810, 75.8)
  weight.enter(20811, 760)
  weight.enter(20811, null)
  weight.enter(20812, 76.2)
  save(before)

  const after = open()!.measures[0]!
  expect([after.name, after.unit, after.goal]).toEqual(['Weight', 'kg', [78]])
  expect([20810, 20811, 20812].map((day) => after.on(day))).toEqual([
    75.8,
    null,
    76.2,
  ])
})

it('keeps the days a habit is planned for, and whether it opens a note', () => {
  saved.set('hibi:journal', FIRST_VERSION)
  const before = open()!
  before.habits[0]!.setPlan({ perWeek: 2, weekdays: [1, 6] }, 20812)
  before.habits[0]!.opensNote = true
  save(before)

  const after = open()!.habits[0]!
  expect(after.plan).toEqual({ perWeek: 2, weekdays: [1, 6] })
  expect(after.opensNote).toBe(true)
})

it('keeps a retired measure and its numbers, off the list', () => {
  saved.set('hibi:journal', FIRST_VERSION)
  const before = open()!
  const weight = before.addMeasure('Weight', 'kg')
  weight.enter(20810, 75.8)
  weight.retiredOn = 20820
  save(before)

  const after = open()!
  expect(after.measures).toHaveLength(0)
  expect(after.retiredMeasures[0]?.retiredOn).toBe(20820)
  expect(after.retiredMeasures[0]?.on(20810)).toBe(75.8)
})
