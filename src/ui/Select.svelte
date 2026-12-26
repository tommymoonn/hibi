<script lang="ts" generics="T">
  import { Check, ChevronsUpDown } from 'lucide'
  import { flushSync, type Snippet } from 'svelte'
  import { fade } from 'svelte/transition'
  import { input, keyName } from '../state/input.svelte'
  import Icon from './Icon.svelte'

  interface Option {
    value: T
    label: string
  }

  interface Props {
    label: string
    options: Option[]
    value: T
    onselect: (value: T) => void
    /** Drawn before each label. */
    mark?: Snippet<[T]>
    class?: string
  }

  let {
    label,
    options,
    value,
    onselect,
    mark,
    class: className,
  }: Props = $props()

  const HEIGHT = 40
  /** Around the options, and to the edge of the window. */
  const EDGE = 5
  const PADDING = 24
  const id = $props.id()

  let root: HTMLElement
  let trigger: HTMLButtonElement
  let list = $state<HTMLElement>()

  let isOpen = $state(false)
  let active = $state(0)
  let placement = $state({ above: false, maxHeight: 0 })

  const selected = $derived(options.findIndex((o) => o.value === value))

  function open() {
    const box = trigger.getBoundingClientRect()
    // A dialog too tall for the window scrolls, and would cut the menu off.
    const dialog = trigger.closest('dialog')
    const isClipped = dialog && getComputedStyle(dialog).overflowY === 'auto'
    const frame = isClipped ? dialog.getBoundingClientRect() : null
    const up = box.top - (frame?.top ?? 0)
    const down = (frame?.bottom ?? innerHeight) - box.bottom
    const above = down < options.length * HEIGHT + PADDING && up > down
    placement = { above, maxHeight: (above ? up : down) - PADDING }
    active = Math.max(0, selected)
    isOpen = true
    flushSync()
    showActive()
  }

  const close = () => (isOpen = false)

  function choose(index: number) {
    close()
    trigger.focus({ preventScroll: true })
    const option = options[index]
    if (option) onselect(option.value)
  }

  function showActive() {
    const option = list?.children[active] as HTMLElement | undefined
    if (!list || !option) return
    // Moves the menu alone: scrollIntoView would move the page as well.
    const { offsetTop: top, offsetHeight: height } = option
    if (top < list.scrollTop) list.scrollTop = top - EDGE
    else if (top + height > list.scrollTop + list.clientHeight) {
      list.scrollTop = top + height + EDGE - list.clientHeight
    }
  }

  function moveTo(index: number) {
    active = (index + options.length) % options.length
    flushSync()
    showActive()
  }

  /** The next option starting with a letter, coming round to the first. */
  function findByLetter(letter: string) {
    const matches = options.flatMap((option, index) =>
      option.label.toLowerCase().startsWith(letter) ? [index] : [],
    )
    return matches.find((index) => index > active) ?? matches[0]
  }

  function onkeydown(event: KeyboardEvent) {
    const key = keyName(event)
    if (!isOpen) {
      if (key !== 'up' && key !== 'down') return
      event.preventDefault()
      event.stopPropagation()
      input.useKeys()
      open()
      return
    }
    if (key === 'shift') return

    // While it's open, every key belongs to the menu.
    event.preventDefault()
    event.stopPropagation()
    input.useKeys()
    if (key === 'esc') close()
    else if (key === 'down') moveTo(active + 1)
    else if (key === 'up') moveTo(active - 1)
    else if (key === 'home') moveTo(0)
    else if (key === 'end') moveTo(options.length - 1)
    else if (['enter', 'space', 'tab'].includes(key)) choose(active)
    else if (key.length === 1) moveTo(findByLetter(key) ?? active)
  }
</script>

<svelte:window
  onpointerdown={(event) => {
    if (isOpen && !root.contains(event.target as Node)) close()
  }}
  onresize={close}
/>

<div bind:this={root} class={['relative min-w-0', className]}>
  <button
    bind:this={trigger}
    type="button"
    class={[
      'flex h-full min-h-9 w-full items-center gap-2.5 rounded-[inherit] pr-2.5 pl-3 font-medium pressable hover:bg-hover',
      { 'bg-hover': isOpen },
    ]}
    role="combobox"
    aria-haspopup="listbox"
    aria-controls="{id}-list"
    aria-expanded={isOpen}
    aria-activedescendant={isOpen ? `${id}-${active}` : undefined}
    aria-label="{label}: {options[selected]?.label ?? ''}"
    onclick={() => (isOpen ? close() : open())}
    {onkeydown}
  >
    {@render mark?.(value)}
    <span class="min-w-0 flex-1 truncate" data-tip-clipped>
      {options[selected]?.label ?? ''}
    </span>
    <span class="text-muted"><Icon node={ChevronsUpDown} size={14} /></span>
  </button>

  {#if isOpen}
    <div
      class={[
        'floating absolute right-0 z-30 w-full min-w-[200px]',
        placement.above ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]',
      ]}
      style:--origin={placement.above ? 'bottom' : 'top'}
      out:fade={{ duration: input.mode === 'keys' ? 0 : 100 }}
    >
      <ul
        bind:this={list}
        id="{id}-list"
        class="relative flex flex-col overflow-y-auto overscroll-contain p-[5px]"
        style:max-height="{placement.maxHeight}px"
        role="listbox"
        tabindex="-1"
        aria-label={label}
        onmousedown={(event) => event.preventDefault()}
      >
        {#each options as option, index (option.value)}
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <li
            id="{id}-{index}"
            class={[
              'option flex h-10 flex-none cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 font-medium',
              { 'active bg-active': index === active },
            ]}
            role="option"
            aria-selected={index === selected}
            onpointermove={() => (active = index)}
            onclick={() => choose(index)}
          >
            {@render mark?.(option.value)}
            <span class="min-w-0 flex-1 truncate">{option.label}</span>
            {#if index === selected}
              <Icon node={Check} size={16} stroke={2.25} />
            {/if}
          </li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  @media (forced-colors: active) {
    .active {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
</style>
