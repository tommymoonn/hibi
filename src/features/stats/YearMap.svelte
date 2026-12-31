<!--
  A year of days, a column for each week. Days outside the chosen period stay in
  place and fade, so changing it moves nothing. Any day opens its note.
-->
<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity'
  import {
    type Day,
    dateName,
    dayOfMonth,
    mondayOf,
    monthName,
    shortDate,
    shortWeekday,
  } from '../../domain/day'
  import type { Habit } from '../../domain/journal.svelte'
  import { firstLine } from '../../domain/note'
  import { firstDay } from '../../domain/progress'
  import { clock } from '../../state/clock.svelte'
  import { screen } from '../../state/screen.svelte'
  import { period } from './period.svelte'

  let { habit }: { habit: Habit } = $props()

  const isWide = new MediaQuery('width >= 43rem', true)
  const weeks = $derived(isWide.current ? 53 : 24)
  const end = $derived(habit.lastDay(clock.today))
  const start = $derived(mondayOf(end) - (weeks - 1) * 7)
  const days = $derived(
    Array.from({ length: end - start + 1 }, (_, i) => start + i),
  )
  const months = $derived(
    days.flatMap((day) => {
      const week = Math.floor((day - start) / 7)
      return dayOfMonth(day) === '1' && week < weeks - 1
        ? [{ week, name: monthName(day) }]
        : []
    }),
  )
  const began = $derived(firstDay(habit, end))

  let pointed = $state<Day | null>(null)
  const inWords = $derived.by(() => {
    if (pointed === null) return 'Click a day to read or write its note'
    const note = habit.notes.get(pointed)
    const state = habit.isDone(pointed)
      ? 'done'
      : pointed < began
        ? 'before you added it'
        : 'not done'
    const text = `${dateName(pointed, clock.today)}, ${state}`
    return note ? `${text}. ${firstLine(note)}` : text
  })

  const dayOf = (event: Event) => {
    const day = (event.target as HTMLElement).dataset.day
    return day ? Number(day) : null
  }
</script>

<div class="flex justify-between gap-6 text-[13px] text-muted">
  <span class="flex-none">
    {#if habit.isRetired}
      {isWide.current ? 'Year' : '24 weeks'} to {shortDate(end, clock.today)}
    {:else}
      {isWide.current ? 'Past year' : 'Past 24 weeks'}
    {/if}
  </span>
  <!-- One fixed place for what's under the mouse, so nothing chases it. -->
  <span class="truncate touch:hidden">{inWords}</span>
</div>
<div class="map" style:--weeks={weeks}>
  <div class="months" aria-hidden="true">
    {#each months as { week, name } (week)}
      <span style:grid-column={week + 1}>{name}</span>
    {/each}
  </div>
  <div class="names" aria-hidden="true">
    {#each [0, 2, 4, 6] as offset (offset)}
      <span>{shortWeekday(start + offset)}</span>
    {/each}
  </div>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div
    class="days"
    onpointerover={(event) => (pointed = dayOf(event) ?? pointed)}
    onpointerleave={() => (pointed = null)}
    onclick={(event) => {
      const day = dayOf(event)
      if (day !== null) screen.openNote(habit, day)
    }}
  >
    {#each days as day (day)}
      <i
        data-day={day}
        class={{
          done: habit.isDone(day),
          out: day <= end - period.days,
          before: day < began,
          noted: habit.notes.has(day),
          open: screen.note?.habit === habit && screen.note.day === day,
        }}
      ></i>
    {/each}
  </div>
</div>

<style>
  .map {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 4px 10px;
    margin-top: 10px;
    color: var(--color-muted);
    font-size: 12px;
    line-height: 16px;
  }

  .months {
    display: grid;
    grid-column: 2;
    grid-template-columns: repeat(var(--weeks), minmax(0, 1fr));
    height: 16px;

    > span {
      grid-row: 1;
      white-space: nowrap;
    }
  }

  .names {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .days {
    display: grid;
    grid-template-rows: repeat(7, auto);
    grid-template-columns: repeat(var(--weeks), minmax(0, 1fr));
    grid-auto-flow: column;
    cursor: pointer;
  }

  /* The gap belongs to the cells, so the mouse is always on one of them. */
  i {
    position: relative;
    display: grid;
    aspect-ratio: 1;
    place-items: center;

    &::before {
      position: absolute;
      inset: 1.25px;
      border-radius: 3.5px;
      background: light-dark(#e2e4ea, var(--color-cell));
      content: '';
    }
  }

  .done::before {
    background: var(--tint);
  }

  .before::before {
    background: none;
    box-shadow: inset 0 0 0 1px var(--color-line);
  }

  .out::before {
    opacity: 0.36;
  }

  .noted::after {
    position: relative;
    width: 32%;
    border-radius: 50%;
    background: var(--color-ground);
    aspect-ratio: 1;
    content: '';
  }

  .noted:not(.done)::after {
    background: var(--color-muted);
  }

  .open::before {
    outline: 2px solid var(--color-ink);
  }
</style>
