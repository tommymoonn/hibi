<script lang="ts">
  import type { IconNode } from 'lucide'
  import type { Snippet } from 'svelte'
  import Icon from './Icon.svelte'
  import Info from './Info.svelte'

  interface Props {
    icon: IconNode
    label: string
    info?: string
    children: Snippet
  }

  let { icon, label, info, children }: Props = $props()
</script>

<div class="flex min-h-10 items-center justify-between gap-3">
  <span class="flex items-center gap-2.5 whitespace-nowrap">
    <span class="text-muted"><Icon node={icon} /></span>
    {label}
    {#if info}<span class="-ml-1.5"><Info text={info} /></span>{/if}
  </span>
  {@render children()}
</div>
