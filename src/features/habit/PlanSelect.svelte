<script module lang="ts">
  export const PLAN_INFO =
    'Changes start this week. Earlier weeks keep the plan they had.'
</script>

<script lang="ts">
  import { cadence, keyOf, type Plan, plansFor } from '../../domain/cadence'
  import Select from '../../ui/Select.svelte'

  interface Props {
    plan: Plan
    onselect: (plan: Plan) => void
    class: string
  }

  let { plan, onselect, class: className }: Props = $props()

  const plans = $derived(plansFor(plan))
  const options = $derived(
    plans.map((plan) => ({ value: keyOf(plan), label: cadence(plan) })),
  )
</script>

<Select
  class={className}
  label="How often"
  {options}
  value={keyOf(plan)}
  onselect={(key) => onselect(plans.find((plan) => keyOf(plan) === key)!)}
/>
