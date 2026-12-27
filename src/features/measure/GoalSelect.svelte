<script lang="ts">
  import type { Measure } from '../../domain/journal.svelte'
  import Select from '../../ui/Select.svelte'

  let { measure, class: className }: { measure: Measure; class: string } =
    $props()

  /** By how many numbers each needs. */
  const options = [
    { value: 0, label: 'No goal' },
    { value: 1, label: 'Reach' },
    { value: 2, label: 'Stay between' },
  ]
</script>

<Select
  class={['h-10 rounded-[10px] bg-cell', className].join(' ')}
  label="Goal"
  {options}
  value={measure.goal.length}
  onselect={(length) =>
    (measure.goal = Array.from({ length }, (_, i) => measure.goal[i] ?? null))}
/>
