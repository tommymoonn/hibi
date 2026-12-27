<script lang="ts">
  import { LayoutList } from 'lucide'
  import { shortDate } from '../../domain/day'
  import {
    bestRun,
    currentRun,
    planKept,
    runLength,
  } from '../../domain/progress'
  import { clock } from '../../state/clock.svelte'
  import HabitNav from '../HabitNav.svelte'
  import MeasureList from './MeasureList.svelte'
  import { period } from './period.svelte'
  import { stats } from './stats.svelte'
</script>

<p class="text-right text-[13px] text-muted lg:hidden">Plan kept</p>
<HabitNav
  icon={LayoutList}
  chosen={stats.current}
  onselect={(habit) => stats.show(habit)}
>
  {#snippet figure(habit)}
    {#if habit.retiredOn !== undefined}
      {shortDate(habit.retiredOn, clock.today)}
    {:else}
      {Math.round(planKept(habit, clock.today, period.days).share * 100)}%
    {/if}
  {/snippet}
  {#snippet detail(habit)}
    {const current = $derived(currentRun(habit, clock.today))}
    {const best = $derived(bestRun(habit))}
    {#if !best.length}
      No runs yet
    {:else if current.length}
      Now {runLength(current)} · Best {runLength(best)}
    {:else}
      Best {runLength(best)}
    {/if}
  {/snippet}
  <MeasureList />
</HabitNav>
