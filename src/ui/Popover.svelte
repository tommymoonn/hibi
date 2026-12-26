<!-- A button with a panel under it, which closes on Esc or a click elsewhere. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'

  interface Props extends HTMLButtonAttributes {
    label: string
    tip?: string
    /** The panel's, in pixels. */
    width: number
    /** Which part of the button the panel lines up with. */
    align?: 'center' | 'end'
    trigger: Snippet
    panel: Snippet<[close: () => void]>
    /** Once it can be seen, and take focus. */
    onopen?: (panel: HTMLElement) => void
  }

  let {
    label,
    tip = label,
    width,
    align = 'end',
    trigger,
    panel,
    onopen,
    ...rest
  }: Props = $props()

  const id = $props.id()
  const GAP = 8
  const MARGIN = 12

  let button: HTMLElement
  let element: HTMLElement
  let isOpen = $state(false)
  /** Its content stays while it leaves. */
  let isShown = $state(false)
  let place = $state({ top: 0, left: 0 })

  const close = () => element.hidePopover()

  function onbeforetoggle({ newState }: ToggleEvent) {
    if (newState !== 'open') return
    isShown = true
    const box = button.getBoundingClientRect()
    const furthest = document.documentElement.clientWidth - width - MARGIN
    const left =
      align === 'end' ? box.right - width : box.left + (box.width - width) / 2
    place = {
      top: box.bottom + GAP,
      left: Math.max(MARGIN, Math.min(furthest, left)),
    }
  }

  async function ontoggle({ newState }: ToggleEvent) {
    isOpen = newState === 'open'
    if (isOpen) return onopen?.(element)
    const leaving = element.getAnimations().map(({ finished }) => finished)
    await Promise.allSettled(leaving)
    if (!isOpen) isShown = false
  }
</script>

<button
  bind:this={button}
  type="button"
  popovertarget={id}
  aria-haspopup="dialog"
  aria-expanded={isOpen}
  aria-label={label}
  data-tip={tip}
  {...rest}
>
  {@render trigger()}
</button>

<div
  bind:this={element}
  {id}
  popover="auto"
  class="floating fixed inset-auto m-0 max-w-[calc(100vw-24px)] overflow-visible p-2 text-ink"
  style:width="{width}px"
  style:top="{place.top}px"
  style:left="{place.left}px"
  role="dialog"
  aria-label={label}
  {onbeforetoggle}
  {ontoggle}
>
  {#if isShown}{@render panel(close)}{/if}
</div>

<style>
  [popover] {
    transition:
      opacity 130ms var(--ease-out),
      overlay 100ms allow-discrete,
      display 100ms allow-discrete;

    &:not(:popover-open) {
      opacity: 0;
      transition-duration: 100ms;
    }
  }

  :global([data-input='keys']) [popover] {
    transition: none;
  }
</style>
