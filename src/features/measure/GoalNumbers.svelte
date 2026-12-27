<script lang="ts">
  import type { Measure } from '../../domain/journal.svelte'
  import AmountField from './AmountField.svelte'

  let { measure }: { measure: Measure } = $props()

  const label = (index: number) =>
    measure.goal.length === 1 ? 'Goal' : index ? 'Highest' : 'Lowest'
</script>

{#if measure.goal.length}
  <div class="flex items-center gap-2 text-muted">
    {#each measure.goal as amount, index (index)}
      {#if index}and{/if}
      <label
        class="flex h-10 w-[112px] items-center gap-1.5 rounded-[10px] bg-cell px-3 focus-within:shadow-[inset_0_0_0_1.5px_var(--color-outline)]"
      >
        <AmountField
          class="font-medium text-ink"
          label={label(index)}
          {amount}
          onset={(next) =>
            (measure.goal = measure.goal.map((n, i) =>
              i === index ? next : n,
            ))}
        />
        <span class="max-w-[5ch] flex-none truncate">{measure.unit}</span>
      </label>
    {/each}
  </div>
{/if}
