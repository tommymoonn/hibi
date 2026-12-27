<script lang="ts">
  import type { Measure } from '../../domain/journal.svelte'

  let { measure, class: className }: { measure: Measure; class: string } =
    $props()
</script>

<input
  value={measure.unit}
  class={[
    'h-10 min-w-0 rounded-[10px] bg-cell px-3 font-medium focus:shadow-[inset_0_0_0_1.5px_var(--color-outline)]',
    className,
  ]}
  aria-label="Unit"
  data-tip="Unit"
  placeholder="Unit"
  autocomplete="off"
  spellcheck="false"
  enterkeyhint="done"
  maxlength="8"
  onchange={(event) => (measure.unit = event.currentTarget.value.trim())}
  onkeydown={(event) => {
    if (event.key === 'Enter') event.currentTarget.blur()
  }}
/>
