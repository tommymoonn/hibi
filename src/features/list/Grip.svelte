<!-- Says that a row can be carried. The whole of it can, not only this. -->
<script lang="ts">
  import { GripVertical } from 'lucide'
  import Icon from '../../ui/Icon.svelte'

  let { top }: { top: number } = $props()
</script>

<span class="grip" style:top="{top}px" aria-hidden="true">
  <Icon node={GripVertical} size={12} />
</span>

<style>
  .grip {
    position: absolute;
    left: 0;
    color: var(--color-muted);
    opacity: 0;
    transition: opacity 100ms ease;
    pointer-events: none;
  }

  @media (hover: hover) {
    :global([data-input='mouse'] :hover) > .grip {
      opacity: 1;
    }
  }
</style>
