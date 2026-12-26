<!-- A diary: the date in the margin, and one column to read down. -->
<script lang="ts">
  import {
    besideNumber,
    type Day,
    dayOfMonth,
    monthHeading,
  } from '../../domain/day'
  import type { Habit, Tracker } from '../../domain/journal.svelte'
  import { clock } from '../../state/clock.svelte'
  import {
    hasModifier,
    input,
    isTyping,
    keyName,
  } from '../../state/input.svelte'
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import { shortcuts } from '../../state/shortcuts.svelte'
  import Button from '../../ui/Button.svelte'
  import { filter } from './filter.svelte'
  import NoteCard from './NoteCard.svelte'
  import NotesFinder from './NotesFinder.svelte'

  const FEW = 12
  const MORE = 20
  let shown = $state(FEW)

  interface Entry {
    tracker: Tracker
    habit: Habit
    note: string
  }

  const find = $derived(filter.query.trim())
  const all = $derived.by(() => {
    const words = find.toLowerCase()
    const byDay = new Map<Day, Entry[]>()
    for (const tracker of journal.trackers) {
      for (const habit of tracker.everyHabit) {
        if (filter.habit && filter.habit !== habit) continue
        const isNamed = habit.name.toLowerCase().includes(words)
        for (const [day, note] of screen.notesOf(habit)) {
          if (!isNamed && !note.toLowerCase().includes(words)) continue
          const entry = { tracker, habit, note }
          const entries = byDay.get(day)
          if (entries) entries.push(entry)
          else byDay.set(day, [entry])
        }
      }
    }
    return [...byDay].sort(([a], [b]) => b - a)
  })

  const months = $derived.by(() => {
    const groups: { name: string; days: typeof all }[] = []
    for (const entry of all.slice(0, shown)) {
      const name = monthHeading(entry[0], clock.today)
      const last = groups.at(-1)
      if (last?.name === name) last.days.push(entry)
      else groups.push({ name, days: [entry] })
    }
    return groups
  })

  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || hasModifier(event) || isTyping(event)) return
    if (event.repeat || screen.dialog || screen.note) return
    if (keyName(event) !== '/' || !shortcuts.allows('/')) return
    event.preventDefault()
    input.useKeys()
    document
      .querySelector<HTMLElement>('[data-search-notes]')
      ?.focus({ preventScroll: true })
  }
</script>

<svelte:window {onkeydown} />

<main class="pb-16 lg:pt-3.5">
  {#if journal.everyHabit.length}
    <div class="grid gap-x-14 lg:grid-cols-[280px_minmax(0,1fr)]">
      <NotesFinder />
      <div class="min-w-0">
        {#each months as { name, days } (name)}
          <section class="month" aria-label={name} data-glide>
            <h2 class="display-serif text-[30px] leading-9">{name}</h2>
            {#each days as [day, entries] (day)}
              <div
                class="mt-10 grid grid-cols-[60px_minmax(0,1fr)] gap-x-3 first-of-type:mt-6 sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-x-4"
                data-glide
              >
                <h3 class="text-[13px] leading-5 text-muted">
                  <span
                    class="block display-serif text-[34px] leading-8 text-ink tabular-nums"
                  >
                    {dayOfMonth(day)}
                  </span>
                  {besideNumber(day, clock.today)}
                </h3>
                <div class="grid gap-5">
                  {#each entries as { tracker, habit, note } (habit)}
                    <NoteCard {tracker} {habit} {day} {note} {find} />
                  {/each}
                </div>
              </div>
            {/each}
          </section>
        {:else}
          {#if find || filter.habit}
            <p class="text-[17px]">
              No notes {filter.habit ? `about ${filter.habit.name}` : ''}
              {find ? `with “${find}” in them` : 'yet'}.
            </p>
            <Button
              look="quiet"
              label="Show every note"
              onclick={() => filter.clear()}
            />
          {:else}
            <p class="max-w-[52ch] text-[17px] text-muted">
              Nothing written yet. Leave a note on any habit and it’s kept here,
              night by night.
            </p>
          {/if}
        {/each}
        {#if all.length > shown}
          <Button
            look="quiet"
            class="mt-8 sm:ml-[100px]"
            label="Show older notes"
            onclick={() => (shown += MORE)}
          />
        {/if}
      </div>
    </div>
  {:else}
    <p class="max-w-[52ch] text-muted">
      Your notes appear here once you add a habit and write about it.
    </p>
  {/if}
</main>

<style>
  .month + .month {
    margin-top: 40px;
    border-top: 1px solid var(--color-line);
    padding-top: 28px;
  }
</style>
