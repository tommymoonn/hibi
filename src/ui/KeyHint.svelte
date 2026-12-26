<script lang="ts">
  import { shortcuts } from '../state/shortcuts.svelte'
  import Key from './Key.svelte'

  let { keys, label }: { keys: string[]; label: string } = $props()

  const isOff = $derived(!keys.some((key) => shortcuts.allows(key)))
</script>

<span class="flex items-center gap-[7px] whitespace-nowrap">
  <span class="flex gap-1">
    {#each keys as key (key)}<Key name={key} />{/each}
  </span>
  <span class={['label', { 'opacity-45': isOff }]}>{label}</span>
</span>
