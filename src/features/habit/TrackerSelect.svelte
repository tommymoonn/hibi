<script lang="ts">
  import type { Habit } from '../../domain/journal.svelte'
  import { glide } from '../../motion'
  import { journal } from '../../state/journal.svelte'
  import Select from '../../ui/Select.svelte'
  import TrackerMark from '../tracker/TrackerMark.svelte'

  let { habit, class: className }: { habit: Habit; class: string } = $props()

  const tracker = $derived(journal.trackerOf(habit))
  const options = $derived(
    journal.trackers.map((value) => ({ value, label: value.name })),
  )
</script>

{#if tracker}
  <Select
    class={['h-10 rounded-[10px] bg-cell', className].join(' ')}
    label="Tracker"
    {options}
    value={tracker}
    onselect={(to) => glide(() => journal.moveHabit(habit, to))}
  >
    {#snippet mark(value)}<TrackerMark tracker={value} />{/snippet}
  </Select>
{/if}
