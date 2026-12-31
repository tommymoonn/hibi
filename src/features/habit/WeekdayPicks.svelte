<!-- Which days. None are lit while any will do. -->
<script lang="ts">
  import { isPicked, pick, type Plan, weekdayNames } from '../../domain/cadence'
  import { weekdays } from '../../domain/day'

  interface Props {
    plan: Plan
    onselect: (plan: Plan) => void
    class?: string
  }

  let { plan, onselect, class: className }: Props = $props()
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class={[
    'grid grid-cols-7 gap-[2px] rounded-[11px] bg-cell p-[3px]',
    className,
  ]}
  role="group"
  aria-label="On these days"
  onmousedown={(event) => event.preventDefault()}
>
  {#each weekdays() as weekday (weekday)}
    {const name = weekdayNames[weekday]!}
    {const isOn = $derived(isPicked(plan, weekday))}
    <button
      type="button"
      class={[
        'finger-room flex h-8 min-w-0 items-center justify-center rounded-[8px] font-medium pressable',
        isOn ? 'bg-thumb text-ink shadow-thumb' : 'text-muted hover:text-ink',
      ]}
      aria-label={name}
      aria-pressed={isOn}
      data-tip={name}
      onclick={() => onselect(pick(plan, weekday))}
    >
      {name[0]}
    </button>
  {/each}
</div>
