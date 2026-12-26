<!-- The label of a tracker's section. Opens its settings. -->
<script lang="ts">
  import type { Tracker } from '../../domain/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import TrackerMark from './TrackerMark.svelte'

  interface Props {
    tracker: Tracker
    isDone?: boolean
  }

  let { tracker, isDone }: Props = $props()

  let mark: TrackerMark

  export const markNode = () => mark.node()
</script>

<h2 class="min-w-0">
  <button
    type="button"
    class="group/name finger-room flex max-w-full items-start gap-[11px] pressable"
    aria-label={tracker.name}
    aria-haspopup="dialog"
    data-tip="Tracker settings"
    onclick={() => screen.openSettings({ kind: 'tracker', tracker })}
  >
    <span class="mt-[5px]">
      <TrackerMark bind:this={mark} {tracker} {isDone} />
    </span>
    <span
      class="line-clamp-2 display-serif text-[25px] leading-[30px] wrap-anywhere decoration-1 underline-offset-[5px] group-hover/name:underline"
    >
      {tracker.name}
    </span>
  </button>
</h2>
