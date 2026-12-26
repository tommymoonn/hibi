<!--
  One tooltip for the whole app. Any element can have one:
    data-tip          what it says
    data-tip-key      the shortcut to show beside it
    data-tip-press    a click or a tap shows it too, at once
    data-tip-clipped  instead of data-tip: its own text, only while cut short
-->
<script lang="ts">
  import { tick } from 'svelte'
  import { input } from '../state/input.svelte'
  import { shortcuts } from '../state/shortcuts.svelte'
  import Key from './Key.svelte'

  const DELAY = 450
  /** How long after one closes the next still opens at once. */
  const WARM = 300
  /** Time to move onto the tooltip itself, to read or select it. */
  const GRACE = 120
  const GAP = 7
  const MARGIN = 8

  let element: HTMLElement
  let target: Element | null = null
  let timer: number | undefined
  let closedAt = -Infinity

  let text = $state('')
  let shortcut = $state<string>()
  let visible = $state(false)
  let instant = $state(false)
  let position = $state({ x: 0, y: 0 })

  function find(from: EventTarget | null) {
    if (!(from instanceof Element)) return null
    // Text that is cut short comes before what its button does.
    const text = from.closest('[data-tip-clipped]')
    if (
      text &&
      (text.scrollWidth > text.clientWidth ||
        text.scrollHeight > text.clientHeight + 6)
    ) {
      return text
    }
    const found = from.closest('[data-tip]')
    return found?.getAttribute('aria-expanded') === 'true' ? null : found
  }

  function hide() {
    clearTimeout(timer)
    target = null
    if (!visible) return
    visible = false
    closedAt = performance.now()
  }

  function leave() {
    clearTimeout(timer)
    timer = window.setTimeout(hide, visible ? GRACE : 0)
  }

  function follow(next: Element | null) {
    if (next === target) {
      if (visible) clearTimeout(timer)
      return
    }
    if (!next) return leave()
    const isWarm = visible || performance.now() - closedAt < WARM
    hide()
    target = next
    instant = isWarm
    if (isWarm) show(next)
    else timer = window.setTimeout(() => show(next), DELAY)
  }

  function press(from: EventTarget | null) {
    const next = from instanceof Element && from.closest('[data-tip-press]')
    if (!next) return
    target = next
    void show(next)
  }

  async function show(next: Element) {
    text = next.getAttribute('data-tip') ?? next.textContent.trim()
    shortcut = next.getAttribute('data-tip-key') ?? undefined
    await tick()
    if (next !== target || !next.isConnected) return
    // Reopening puts it above a dialog that opened since.
    element.hidePopover()
    element.showPopover()

    const box = next.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = element
    const center = box.left + box.width / 2
    const furthest = innerWidth - width - MARGIN
    const x = Math.max(MARGIN, Math.min(furthest, center - width / 2))
    const isAbove = box.top - height - GAP > MARGIN
    position = {
      x,
      y: isAbove ? box.top - height - GAP : box.bottom + GAP,
    }
    visible = true
  }
</script>

<svelte:document
  onpointerover={(event) => {
    if (event.pointerType !== 'mouse') return
    if (element.contains(event.target as Node)) clearTimeout(timer)
    else follow(find(event.target))
  }}
  onpointerdown={hide}
  onclick={(event) => press(event.target)}
  onkeydown={hide}
  onscrollcapture={hide}
  onfocusin={(event) => {
    if (input.mode === 'keys') follow(find(event.target))
  }}
/>

<div
  bind:this={element}
  class={['tooltip', { visible, instant }]}
  popover="manual"
  role="tooltip"
  style:left="{position.x}px"
  style:top="{position.y}px"
>
  <span class="line-clamp-8 whitespace-pre-line">{text}</span>
  {#if shortcut && shortcuts.allows(shortcut)}<Key name={shortcut} />{/if}
</div>

<style>
  .tooltip {
    position: fixed;
    inset: auto;
    align-items: center;
    gap: 9px;
    width: max-content;
    max-width: min(320px, calc(100vw - 16px));
    overflow-wrap: anywhere;
    padding: 6px 10px;
    border-radius: 9px;
    /* Dark on either theme, and so is everything in it. */
    color-scheme: dark;
    background: var(--color-hover);
    box-shadow:
      0 0 0 1px var(--color-edge),
      0 8px 20px -8px rgb(0 0 0 / 0.6);
    color: var(--color-ink);
    font: 500 13px/1.4 var(--font-sans);
    pointer-events: none;
    opacity: 0;
    transition: opacity 80ms ease;

    &:popover-open {
      display: flex;
    }
  }

  .visible {
    opacity: 1;
    pointer-events: auto;
    transition: opacity 120ms var(--ease-out);
  }

  .instant {
    transition-duration: 0ms;
  }

  .tooltip > :global(kbd) {
    margin-right: -3px;
    background: var(--color-surface);
  }
</style>
