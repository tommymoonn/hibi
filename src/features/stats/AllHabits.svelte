<!-- The rest of every row in the list beside it, line for line. -->
<script lang="ts">
  import { colorValue } from '../../domain/colors'
  import { shortDate } from '../../domain/day'
  import type { Habit } from '../../domain/journal.svelte'
  import {
    bestRun,
    currentRun,
    planKept,
    type Run,
    runLength,
    weeklyTicks,
  } from '../../domain/progress'
  import { clock } from '../../state/clock.svelte'
  import { journal } from '../../state/journal.svelte'
  import { reorder } from '../list/reorder.svelte'
  import { period } from './period.svelte'

  const trackers = $derived(journal.trackers.filter((t) => t.habits.length))
  const weeks = $derived(Math.ceil(period.days / 7))
  const inWords = (run: Run) => (run.length ? runLength(run) : '–')
  const sum = (habit: Habit) => {
    const { done, planned } = planKept(habit, clock.today, period.days)
    return `${done} done, ${planned} planned`
  }
</script>

<div
  class="min-w-0 max-lg:hidden"
  role="table"
  aria-label="How your habits are going"
>
  <div class="row text-[13px] text-muted" role="row">
    <span class="sr-only" role="columnheader">Habit</span>
    <span role="columnheader">Plan kept</span>
    <span role="columnheader">Each week</span>
    <span role="columnheader">Current run</span>
    <span role="columnheader">Best run</span>
  </div>
  {#each trackers as tracker (tracker)}
    <div
      class="habit-group"
      data-glide
      role="rowgroup"
      style:--tint={colorValue(tracker.color)}
    >
      {#each reorder.previewOf(tracker) as habit (habit)}
        <div class="row" role="row" data-glide="row-{habit.id}">
          <span class="sr-only" role="rowheader">{habit.name}</span>
          <span role="cell" data-tip={sum(habit)}>
            <span class="bar" role="img" aria-label={sum(habit)}>
              <span
                style:--share={planKept(habit, clock.today, period.days).share}
              ></span>
            </span>
          </span>
          <span
            class="weeks"
            role="cell"
            style:--gap={weeks > 20 ? '1px' : '3px'}
          >
            {#each weeklyTicks(habit, clock.today, weeks) as { monday, done, planned } (monday)}
              <i
                class={{ none: !done }}
                style:height="{Math.max(
                  2,
                  Math.min(1, done / (planned || 1)) * 24,
                )}px"
                data-tip="Week of {shortDate(
                  monday,
                  clock.today,
                )}: {done} done, {planned} planned"
              ></i>
            {/each}
          </span>
          <span class="tabular-nums" role="cell">
            {inWords(currentRun(habit, clock.today))}
          </span>
          <span class="text-muted tabular-nums" role="cell">
            {inWords(bestRun(habit))}
          </span>
        </div>
      {/each}
    </div>
  {/each}
</div>

<style>
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.7fr) 88px 88px;
    gap: 32px;
    align-items: center;
    height: 36px;

    > :nth-last-child(-n + 2) {
      text-align: right;
    }
  }

  .weeks {
    display: flex;
    gap: var(--gap);
    align-items: flex-end;
    height: 24px;
  }

  i {
    flex: 1;
    max-width: 40px;
    border-radius: 2px;
    background: var(--tint);
  }

  .none {
    background: var(--color-edge);
  }

  .bar {
    display: grid;
    align-items: center;
    height: 24px;

    &::before,
    > span {
      grid-area: 1 / 1;
      height: 6px;
      border-radius: 99px;
      background: var(--color-cell);
      content: '';
    }

    > span {
      background: var(--tint);
      clip-path: inset(0 calc((1 - var(--share)) * 100%) 0 0 round 99px);
      transition: clip-path 240ms var(--ease-out);
    }
  }
</style>
