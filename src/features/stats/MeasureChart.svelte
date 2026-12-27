<!-- One line, drawn the same way whatever is measured. -->
<script lang="ts">
  import {
    type Day,
    dateName,
    dayOfMonth,
    mondayOf,
    monthName,
    shortDate,
  } from '../../domain/day'
  import type { Measure } from '../../domain/journal.svelte'
  import {
    type Entry,
    inFigures,
    roundly,
    weeklyAverages,
    withUnit,
  } from '../../domain/measure'
  import { clock } from '../../state/clock.svelte'
  import { period } from './period.svelte'

  let { measure, entries }: { measure: Measure; entries: Entry[] } = $props()

  const HEIGHT = 240
  const TOP = 6
  const LEFT = 48
  const RIGHT = 6
  /** Under the line, for the dates. */
  const FOOT = 32

  let width = $state(0)
  let pointedDay = $state<Day | null>(null)

  /** A year of days is too many to tell apart. */
  const isWeekly = $derived(period.days === 365)
  const points = $derived(isWeekly ? weeklyAverages(entries) : entries)
  const pointed = $derived(points.find(([day]) => day === pointedDay))
  const shown = $derived(pointed ?? points.at(-1))
  /** Round numbers that take in every point and the goal. */
  const ticks = $derived.by(() => {
    const amounts = [...points.map(([, amount]) => amount), ...measure.target]
    const low = Math.min(...amounts)
    const high = Math.max(...amounts)
    const rough = (high - low || 2) / 3
    const power = 10 ** Math.floor(Math.log10(rough))
    const step = ([1, 2, 5].find((n) => n * power >= rough) ?? 10) * power
    const first = Math.floor(low / step)
    const last = Math.max(first + 1, Math.ceil(high / step))
    return Array.from(
      { length: last - first + 1 },
      (_, i) => (first + i) * step,
    )
  })

  const start = $derived(clock.today - period.days + 1)
  const from = $derived(isWeekly ? mondayOf(start) : start)
  const to = $derived(isWeekly ? mondayOf(clock.today) : clock.today)
  const x = (day: Day) =>
    LEFT + ((day - from) / (to - from)) * (width - LEFT - RIGHT)
  const y = (amount: number) => {
    const low = ticks[0]!
    const high = ticks.at(-1)!
    return TOP + (1 - (amount - low) / (high - low)) * HEIGHT
  }

  const dates = $derived.by(() => {
    const days = Array.from({ length: to - from + 1 }, (_, i) => from + i)
    if (period.days === 30) {
      return days
        .filter((day) => day === mondayOf(day))
        .map((day) => ({ day, name: shortDate(day, clock.today) }))
    }
    const step = isWeekly && width < 560 ? 2 : 1
    return days
      .filter((day) => dayOfMonth(day) === '1')
      .filter((_, i) => i % step === 0)
      .map((day) => ({ day, name: monthName(day) }))
  })

  function point(event: PointerEvent & { currentTarget: Element }) {
    const at = event.clientX - event.currentTarget.getBoundingClientRect().left
    const away = ([day]: Entry) => Math.abs(x(day) - at)
    pointedDay = points.reduce((a, b) => (away(b) < away(a) ? b : a))[0]
  }
</script>

<div class="flex justify-between gap-4 text-[13px] text-muted">
  <span class="flex-none">
    {isWeekly ? 'Average each week' : 'Every entry'}
  </span>
  <span class="truncate">
    {#if pointed}
      {const [day, amount] = $derived(pointed)}
      {isWeekly
        ? `Week of ${shortDate(day, clock.today)}: ${withUnit(roundly(amount), measure)}`
        : `${dateName(day, clock.today)}: ${withUnit(inFigures(amount), measure)}`}
    {:else if measure.target.length && points.length}
      {measure.target.length === 1
        ? 'The dashed line is your goal'
        : 'Your goal is between the dashed lines'}
    {/if}
  </span>
</div>
<div
  class="mt-3.5"
  style:height="{TOP + HEIGHT + FOOT}px"
  bind:clientWidth={width}
>
  {#if !points.length}
    <p>
      {measure.entries.size
        ? 'Nothing entered in this time.'
        : 'Its line starts once you enter a number on the list.'}
    </p>
  {:else if width}
    <svg
      {width}
      height={TOP + HEIGHT + FOOT}
      role="img"
      aria-label="{measure.name} over time"
      onpointermove={point}
      onpointerleave={() => (pointedDay = null)}
    >
      <rect {width} height="100%" fill="transparent" />
      {#each ticks as tick (tick)}
        <line class="tick" x1={LEFT} x2={width} y1={y(tick)} y2={y(tick)} />
        <text x={LEFT - 10} y={y(tick) + 4} text-anchor="end">
          {inFigures(tick)}
        </text>
      {/each}
      {#each dates as { day, name } (day)}
        {#if x(day) < width - 36}
          <text x={x(day)} y={TOP + HEIGHT + 24}>{name}</text>
        {/if}
      {/each}
      {#each measure.target as amount, i (i)}
        <line class="goal" x1={LEFT} x2={width} y1={y(amount)} y2={y(amount)} />
      {/each}
      <polyline
        points={points.map(([day, n]) => `${x(day)},${y(n)}`).join(' ')}
      />
      {#if shown}<circle cx={x(shown[0])} cy={y(shown[1])} r="5" />{/if}
    </svg>
  {/if}
</div>

<style>
  svg {
    display: block;
    touch-action: pan-y;
  }

  text {
    fill: var(--color-muted);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  .tick {
    stroke: var(--color-line);
  }

  /* As the plan is drawn over a habit's weeks. */
  .goal {
    stroke: var(--color-outline);
    stroke-width: 1.5;
    stroke-dasharray: 4 4;
  }

  polyline {
    fill: none;
    stroke: var(--color-ink);
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  circle {
    fill: var(--color-ink);
    stroke: var(--color-ground);
    stroke-width: 2.5;
  }
</style>
