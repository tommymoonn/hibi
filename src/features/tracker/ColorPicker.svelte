<script lang="ts">
  import {
    colorHue,
    colorValue,
    hueTrack,
    presetColors,
    type TrackerColor,
  } from '../../domain/colors'

  interface Props {
    value: TrackerColor
    onselect: (color: TrackerColor) => void
  }

  let { value, onselect }: Props = $props()

  const title = (name: string) => name.charAt(0).toUpperCase() + name.slice(1)
</script>

<div
  class="-mx-[5px] grid grid-cols-7 min-[480px]:grid-cols-14"
  role="group"
  aria-label="Colour"
>
  {#each presetColors as color (color)}
    <button
      type="button"
      class="grid h-8 place-items-center rounded-full pressable touch:h-11"
      style:--press="0.9"
      style:--tint={colorValue(color)}
      aria-label={title(color)}
      aria-pressed={color === value}
      data-tip={title(color)}
      onclick={() => onselect(color)}
    >
      <span
        class={[
          'size-5 rounded-full bg-tint transition-shadow duration-140 ease-[ease]',
          color === value &&
            'shadow-[0_0_0_2.5px_var(--color-surface),0_0_0_4.5px_var(--tint)]',
        ]}
      ></span>
    </button>
  {/each}
</div>

<input
  type="range"
  min="0"
  max="359"
  value={colorHue(value)}
  aria-label="Custom colour"
  aria-valuetext="{colorHue(value)} degrees"
  style:background={hueTrack}
  style:--tint={colorValue(value)}
  data-tip="Drag for a custom colour"
  oninput={(event) => onselect(event.currentTarget.valueAsNumber)}
/>

<style>
  /* The track offers exactly the colours that can be picked. */
  input {
    display: block;
    width: 100%;
    height: 14px;
    margin-top: -4px;
    border-radius: 99px;
    appearance: none;
    cursor: pointer;
  }

  input::-webkit-slider-thumb {
    width: 22px;
    height: 22px;
    border: 3px solid #fff;
    border-radius: 50%;
    appearance: none;
    background: var(--tint);
    box-shadow: 0 1px 5px rgb(0 0 0 / 0.5);
  }

  input::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border: 3px solid #fff;
    border-radius: 50%;
    background: var(--tint);
  }
</style>
