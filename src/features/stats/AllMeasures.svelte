<!-- Every measure in one table, as there is for every habit. -->
<script lang="ts">
  import type { Measure } from '../../domain/journal.svelte'
  import {
    average,
    entriesWithin,
    goalInWords,
    goalStatus,
    inFigures,
    latest,
    roundly,
    weeklyAverages,
    withUnit,
  } from '../../domain/measure'
  import { clock } from '../../state/clock.svelte'
  import { reorder } from '../list/reorder.svelte'
  import { period } from './period.svelte'

  const HEIGHT = 28

  /** Each line fills its own height: units can't be compared. */
  function lineOf(measure: Measure) {
    const entries = entriesWithin(measure, clock.today, period.days)
    const points = period.days === 365 ? weeklyAverages(entries) : entries
    const amounts = points.map(([, amount]) => amount)
    const low = Math.min(...amounts)
    const span = Math.max(...amounts) - low || 1
    return points
      .map(([day, amount]) => {
        const x = Math.max(0, 1 - (clock.today - day) / (period.days - 1)) * 100
        return `${x},${(1 - (amount - low) / span) * HEIGHT}`
      })
      .join(' ')
  }

  function averageOf(measure: Measure) {
    const entries = entriesWithin(measure, clock.today, period.days)
    return entries.length ? withUnit(roundly(average(entries)), measure) : '–'
  }
</script>

<div
  class="min-w-0 max-lg:hidden"
  role="table"
  aria-label="How your measures are going"
>
  <div class="row text-[13px] text-muted" role="row">
    <span role="columnheader">Measure</span>
    <span role="columnheader">Over time</span>
    <span role="columnheader">Latest</span>
    <span role="columnheader">Average</span>
    <span role="columnheader">Goal</span>
  </div>
  <div class="habit-group" role="rowgroup">
    {#each reorder.measurePreview as measure (measure)}
      {const last = $derived(latest(measure, clock.today))}
      <div class="row tall" role="row" data-glide="row-{measure.id}">
        <span class="truncate font-medium" role="rowheader" data-tip-clipped>
          {measure.name}
        </span>
        <span role="cell">
          <svg
            viewBox="0 0 100 {HEIGHT}"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline points={lineOf(measure)} />
          </svg>
        </span>
        <span class="tabular-nums" role="cell">
          {last ? withUnit(inFigures(last[1]), measure) : '–'}
        </span>
        <span class="text-muted tabular-nums" role="cell">
          {averageOf(measure)}
        </span>
        <span class="tabular-nums" role="cell">
          <span class="block truncate">{goalInWords(measure) || 'None'}</span>
          {#if measure.target.length}
            <span class="block text-[13px] leading-4 text-muted">
              {goalStatus(measure, clock.today)}
            </span>
          {/if}
        </span>
      </div>
    {/each}
  </div>
</div>

<style>
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr) 88px 88px 160px;
    gap: 24px;
    align-items: center;
    height: 36px;

    > :nth-last-child(-n + 3) {
      text-align: right;
    }
  }

  .tall {
    height: 60px;
  }

  svg {
    display: block;
    width: 100%;
    height: 28px;
    overflow: visible;
  }

  polyline {
    fill: none;
    stroke: var(--color-ink);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }
</style>
