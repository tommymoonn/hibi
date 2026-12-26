<script lang="ts">
  import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    CornerDownLeft,
    type IconNode,
  } from 'lucide'
  import { input } from '../state/input.svelte'
  import { shortcuts } from '../state/shortcuts.svelte'
  import Icon from './Icon.svelte'

  /** `name` is what `keyName` calls the key. */
  let { name }: { name: string } = $props()

  const icons: Record<string, IconNode> = {
    up: ArrowUp,
    down: ArrowDown,
    left: ArrowLeft,
    right: ArrowRight,
    enter: CornerDownLeft,
  }
  const icon = $derived(icons[name])
</script>

<kbd
  class={{
    pressed: input.pressed.has(name),
    off: !shortcuts.allows(name),
  }}
>
  {#if icon}
    <Icon node={icon} size={12} stroke={2} />
  {:else}
    {name.charAt(0).toUpperCase() + name.slice(1)}
  {/if}
</kbd>

<style>
  /* A cap with a lit top edge and a side to it, that goes down when pressed. */
  kbd {
    --side: light-dark(#c3c6d0, #0c0d0f);

    display: inline-grid;
    place-items: center;
    min-width: 23px;
    height: 21px;
    padding-inline: 6px;
    border-radius: 6px;
    background: light-dark(#ffffff, #34363c);
    box-shadow:
      inset 0 0 0 1px light-dark(#d5d8e0, transparent),
      inset 0 1px 0 light-dark(#ffffff, #4b4e57),
      0 2.5px 0 var(--side);
    color: var(--color-ink);
    font: 400 14.5px/1 var(--font-serif);
  }

  /* Without a transition: one here makes text all over the page flicker. */
  .pressed,
  .off {
    box-shadow:
      inset 0 0 0 1px light-dark(#d5d8e0, transparent),
      0 0 0 var(--side);
    transform: translateY(2.5px);
  }

  .pressed {
    background: light-dark(#dfe1e8, #4a4d55);
  }

  .off {
    background: light-dark(#ebecf0, #202125);
    color: var(--color-muted);
    opacity: 0.55;
  }
</style>
