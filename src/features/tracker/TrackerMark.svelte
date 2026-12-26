<!-- A tracker's icon, which turns into a tick once everything in it is done. -->
<script lang="ts">
  import { colorValue } from '../../domain/colors'
  import type { Tracker } from '../../domain/journal.svelte'
  import Checkmark from '../../ui/Checkmark.svelte'
  import Icon from '../../ui/Icon.svelte'

  interface Props {
    tracker: Tracker
    isDone?: boolean
  }

  let { tracker, isDone = false }: Props = $props()

  let element: HTMLElement

  /** For whoever animates it. */
  export const node = () => element
</script>

<span
  bind:this={element}
  class="relative grid size-5 flex-none place-items-center text-tint"
  style:--tint={colorValue(tracker.color)}
>
  <span
    class={[
      'col-start-1 row-start-1 transition-opacity duration-140 ease-[ease]',
      { 'opacity-0': isDone },
    ]}
  >
    <Icon node={tracker.icon.node} size={18} />
  </span>
  <span
    class={[
      'col-start-1 row-start-1 grid size-5 place-items-center rounded-full bg-tint text-ground transition-opacity duration-140 ease-[ease]',
      { 'opacity-0': !isDone },
    ]}
  >
    <Checkmark drawn={isDone} />
  </span>
</span>
