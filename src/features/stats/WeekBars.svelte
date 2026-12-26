<!-- Days done in each week, against the plan. -->
<script lang="ts">
  import { dayOfMonth, monthName, shortDate } from '../../domain/day'
  import type { Habit } from '../../domain/journal.svelte'
  import { weeklyTicks } from '../../domain/progress'
  import { clock } from '../../state/clock.svelte'
  import { period } from './period.svelte'

  let { habit }: { habit: Habit } = $props()

  const HEIGHT = 96
  /** A quarter is the least that says anything. Within it, the rest fades. */
  const weeks = $derived(period.days === 365 ? 53 : 13)
  const end = $derived(habit.lastDay(clock.today))
  const bars = $derived(weeklyTicks(habit, end, weeks))
  const top = $derived(
    Math.max(habit.perWeek, ...bars.flatMap((b) => [b.done, b.planned])),
  )
  /** A line for each plan, over the weeks it was for. */
  const plans = $derived.by(() => {
    const lines: { from: number; to: number; planned: number }[] = []
    bars.forEach(({ planned }, i) => {
      const last = lines.at(-1)
      if (last?.planned === planned) last.to = i + 1
      else lines.push({ from: i, to: i + 1, planned })
    })
    return lines.filter(({ planned }) => planned)
  })
  const hasChanged = $derived(
    plans.some(({ planned }) => planned !== habit.perWeek),
  )
  const labels = $derived(
    bars.map(({ monday }, i) => {
      const isFirst = Number(dayOfMonth(monday)) <= 7
      return isFirst && i < weeks - (weeks > 20 ? 2 : 0)
        ? monthName(monday)
        : ''
    }),
  )

  let pointed = $state<number | null>(null)
  const shown = $derived(pointed === null ? null : bars[pointed])
</script>

<div class="flex justify-between gap-4 text-[13px] text-muted">
  <span>Days done each week</span>
  <span class="truncate">
    {#if shown}
      Week of {shortDate(shown.monday, clock.today)}: {shown.done} done, {shown.planned}
      planned
    {:else}
      The line is your plan, {hasChanged ? 'now ' : ''}{habit.perWeek} a week
    {/if}
  </span>
</div>
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="bars"
  style:--height="{HEIGHT}px"
  style:--gap={weeks > 20 ? '3px' : '6px'}
  onpointerleave={() => (pointed = null)}
>
  {#each plans as { from, to, planned } (from)}
    <span
      class="plan"
      style:--from={from / weeks}
      style:--to={to / weeks}
      style:bottom="{(planned / top) * HEIGHT + 20}px"
    ></span>
  {/each}
  {#each bars as { monday, done }, i (monday)}
    <div onpointerenter={() => (pointed = i)}>
      <i
        class={{ none: !done, out: monday + 6 <= end - period.days }}
        style:height="{Math.max(2, (done / top) * HEIGHT)}px"
      ></i>
      <span>{labels[i]}</span>
    </div>
  {/each}
</div>

<style>
  .bars {
    position: relative;
    display: flex;
    margin-top: 14px;
    margin-inline: calc(var(--gap) / -2);

    > div {
      display: flex;
      min-width: 0;
      height: calc(var(--height) + 20px);
      flex: 1;
      flex-direction: column;
      justify-content: flex-end;
      padding-inline: calc(var(--gap) / 2);

      > span {
        height: 20px;
        color: var(--color-muted);
        font-size: 12px;
        line-height: 24px;
        white-space: nowrap;
      }
    }
  }

  i {
    border-radius: 3px 3px 0 0;
    background: var(--tint);
  }

  .none {
    background: var(--color-edge);
  }

  .out {
    opacity: 0.36;
  }

  .plan {
    position: absolute;
    z-index: 1;
    right: calc((1 - var(--to)) * 100% + var(--gap) / 2);
    left: calc(var(--from) * 100% + var(--gap) / 2);
    border-top: 1.5px dashed var(--color-outline);
    pointer-events: none;
  }
</style>
