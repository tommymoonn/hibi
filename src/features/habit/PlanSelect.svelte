<script module lang="ts">
  export const PLAN_INFO =
    'Changes start this week. Earlier weeks keep the plan they had.'
</script>

<script lang="ts">
  import { cadence, plans } from '../../domain/cadence'
  import type { Habit } from '../../domain/journal.svelte'
  import { clock } from '../../state/clock.svelte'
  import Select from '../../ui/Select.svelte'

  let { habit, class: className }: { habit: Habit; class: string } = $props()

  const options = plans.map((value) => ({ value, label: cadence(value) }))
</script>

<Select
  class={['h-10 rounded-[10px] bg-cell', className].join(' ')}
  label="How often"
  {options}
  value={habit.perWeek}
  onselect={(perWeek) => habit.setPlan(perWeek, clock.today)}
/>
