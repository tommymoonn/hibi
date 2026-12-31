<script lang="ts">
  interface Props {
    label: string
    isOn: boolean
    onclick: () => void
    /** Its name is already beside it. */
    isBare?: boolean
  }

  let { label, isOn, onclick, isBare = false }: Props = $props()
</script>

<button
  type="button"
  class="finger-room flex flex-none items-center gap-2.5 pressable hover:text-ink"
  role="switch"
  aria-checked={isOn}
  aria-label={isBare ? label : undefined}
  {onclick}
>
  {#if !isBare}{label}{/if}
  <span class={['track', { on: isOn }]}><span class="thumb"></span></span>
</button>

<style>
  /* The same track and glide as Segmented. */
  .track {
    width: 38px;
    height: 22px;
    padding: 3px;
    border-radius: 8px;
    background: var(--color-cell);
  }

  .thumb {
    display: block;
    width: 16px;
    height: 16px;
    border-radius: 5.5px;
    background: var(--color-outline);
    transition:
      transform 200ms var(--ease-in-out),
      background-color 200ms ease;
  }

  .on .thumb {
    background: var(--color-ink);
    transform: translateX(16px);
  }

  @media (forced-colors: active) {
    .track {
      border: 1px solid ButtonText;
    }

    .thumb {
      forced-color-adjust: none;
      background: ButtonText;
    }
  }
</style>
