<!-- Narrows the notes down to one habit: from a list, or a menu on a phone. -->
<script lang="ts">
  import { NotebookText } from 'lucide'
  import type { Habit } from '../../domain/journal.svelte'
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import Select from '../../ui/Select.svelte'
  import HabitNav from '../HabitNav.svelte'
  import TrackerMark from '../tracker/TrackerMark.svelte'
  import { filter } from './filter.svelte'

  const options = $derived<{ value: Habit | null; label: string }[]>([
    { value: null, label: 'All habits' },
    ...journal.everyHabit.map((habit) => ({ value: habit, label: habit.name })),
  ])

  function show(habit: Habit | null) {
    filter.habit = habit
    screen.scroller?.scrollTo({ top: 0 })
  }
</script>

<div class="mb-8 lg:hidden">
  <Select
    class="h-10 rounded-[10px] bg-cell"
    label="Show"
    {options}
    value={filter.habit}
    onselect={show}
  >
    {#snippet mark(habit)}
      {const tracker = $derived(habit && journal.trackerOf(habit))}
      {#if tracker}<TrackerMark {tracker} />{/if}
    {/snippet}
  </Select>
</div>
<div class="max-lg:hidden">
  <HabitNav icon={NotebookText} chosen={filter.habit} onselect={show}>
    {#snippet figure(habit)}{screen.notesOf(habit).length || ''}{/snippet}
  </HabitNav>
</div>
