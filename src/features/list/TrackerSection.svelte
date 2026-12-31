<script lang="ts">
  import { colorValue } from '../../domain/colors'
  import type { Tracker } from '../../domain/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import { pop, swell } from '../../motion'
  import TrackerName from '../tracker/TrackerName.svelte'
  import AddHabit from './AddHabit.svelte'
  import HabitRow from './HabitRow.svelte'
  import { list } from './list.svelte'
  import { reorder } from './reorder.svelte'
  import Slot from './Slot.svelte'

  let { tracker, index }: { tracker: Tracker; index: number } = $props()

  let name: TrackerName

  $effect(() => {
    const tick = list.lastTick
    if (tick?.finished === 'day') swell(name.markNode(), index)
    if (
      tick?.finished === 'tracker' &&
      tracker.everyHabit.includes(tick.habit)
    ) {
      pop(name.markNode())
    }
  })
</script>

<section
  class="min-w-0 border-t border-line pt-3.5"
  style:--tint={colorValue(tracker.color)}
  aria-label={tracker.name}
  data-glide
  data-tracker={tracker.id}
  hidden={reorder.tracker?.item === tracker}
  {@attach reorder.liftTracker(tracker)}
>
  <div class="mb-2.5">
    <TrackerName
      bind:this={name}
      {tracker}
      isDone={tracker.isDone(screen.day)}
    />
  </div>

  {#each reorder.habitsOf(tracker) as habit (habit)}
    {#if habit}
      <HabitRow {habit} />
    {:else if reorder.habit}
      <Slot
        height={reorder.habit.height}
        lands={reorder.habit.item.id}
        class="-mx-3 my-0.5"
      />
    {/if}
  {/each}
  {#each tracker.retiredAfter(screen.day) as habit (habit)}
    <HabitRow {habit} />
  {/each}
  <AddHabit {tracker} />
</section>
