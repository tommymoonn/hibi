<script lang="ts">
  import type { IconNode } from 'lucide'

  interface Props {
    node: IconNode
    size?: number
    stroke?: number
  }

  let { node, size = 16, stroke = 1.75 }: Props = $props()
</script>

<svg
  class="block flex-none"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={stroke}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#each node as [tag, attributes], index (index)}
    <svelte:element this={tag} {...attributes} />
  {/each}
</svg>
