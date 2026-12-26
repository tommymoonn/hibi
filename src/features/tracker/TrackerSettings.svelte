<script lang="ts">
  import { Trash2 } from 'lucide'
  import { tick } from 'svelte'
  import { colorValue, type TrackerColor } from '../../domain/colors'
  import type { TrackerIcon } from '../../domain/icons'
  import type { Tracker } from '../../domain/journal.svelte'
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import CloseButton from '../../ui/CloseButton.svelte'
  import { pop } from '../../motion'
  import NameField from '../../ui/NameField.svelte'
  import ColorPicker from './ColorPicker.svelte'
  import IconPicker from './IconPicker.svelte'
  import TrackerMark from './TrackerMark.svelte'

  interface Props {
    tracker: Tracker
    onclose: () => void
  }

  let { tracker, onclose }: Props = $props()

  let mark: TrackerMark

  function check(name: string) {
    const other = journal.findTracker(name)
    return other && other !== tracker
      ? `You already have a tracker called ${other.name}`
      : null
  }

  function setColor(color: TrackerColor) {
    tracker.color = color
    // Dragging through colours is feedback enough.
    if (typeof color === 'string') pop(mark.node())
  }

  async function setIcon(icon: TrackerIcon) {
    tracker.icon = icon
    await tick()
    pop(mark.node())
  }
</script>

<div class="flex flex-col gap-4 px-4 py-[18px] sm:px-[22px] sm:py-5">
  <div class="flex items-start gap-3">
    <span
      class="grid size-11 flex-none place-items-center rounded-xl bg-tint/18"
      style:--tint={colorValue(tracker.color)}
    >
      <span class="scale-125"><TrackerMark bind:this={mark} {tracker} /></span>
    </span>
    <NameField
      label="Name"
      class="mt-0.5 text-[30px] leading-[38px] sm:text-[34px]"
      maxlength={28}
      value={tracker.name}
      {check}
      onrename={(name) => (tracker.name = name)}
      onenter={onclose}
    />
    <CloseButton onclick={onclose} />
  </div>

  <ColorPicker value={tracker.color} onselect={setColor} />
  <IconPicker value={tracker.icon} color={tracker.color} onselect={setIcon} />

  <div class="mt-1 flex items-center justify-between gap-2.5">
    <Button
      icon={Trash2}
      label="Delete tracker"
      onclick={() => screen.askToDelete()}
    />
    <Button look="primary" label="Done" onclick={onclose} />
  </div>
</div>
