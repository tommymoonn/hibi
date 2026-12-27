<!-- One thing to choose in the list beside the stats or the notes. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'

  interface Props extends HTMLButtonAttributes {
    isChosen: boolean
  }

  let { isChosen, class: className, children, ...rest }: Props = $props()
</script>

<button
  type="button"
  {...rest}
  class={[
    'flex min-h-9 w-full items-center gap-[11px] rounded-[9px] px-3 pressable',
    isChosen ? 'bg-surface text-ink' : 'text-muted hover:text-ink',
    className,
  ]}
  aria-current={isChosen || undefined}
  data-chosen={isChosen || undefined}
>
  {@render children?.()}
</button>
