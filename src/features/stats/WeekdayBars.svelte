<script lang="ts">
  import { weekdays } from '../../domain/day'
  import type { Habit } from '../../domain/journal.svelte'
  import { weekdayShares } from '../../domain/progress'
  import { clock } from '../../state/clock.svelte'
  import { period } from './period.svelte'

  let { habit }: { habit: Habit } = $props()

  const HEIGHT = 76
  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const order = $derived(weekdays())
  const shares = $derived(
    weekdayShares(habit, habit.lastDay(clock.today), period.days),
  )
</script>

<h3 class="text-[13px] text-muted">Share of each weekday done</h3>
<div class="weekdays">
  {#each shares as { done, all, share }, i (i)}
    <div data-tip={all ? `${done} of ${all}` : 'Not planned'}>
      <span class="tabular-nums">
        {all ? `${Math.round(share * 100)}%` : ''}
      </span>
      <i class={{ none: !done }} style:height="{Math.max(2, share * HEIGHT)}px"
      ></i>
      <span class="text-muted">{NAMES[order[i]!]}</span>
    </div>
  {/each}
</div>

<style>
  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 8px;
    align-items: end;
    height: 116px;
    margin-top: 14px;
    font-size: 12px;
    line-height: 20px;
    text-align: center;
  }

  i {
    display: block;
    border-radius: 3px 3px 0 0;
    background: var(--tint);
  }

  .none {
    background: var(--color-edge);
  }
</style>
