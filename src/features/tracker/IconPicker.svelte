<!--
  Search and grid for every Lucide icon. There are over two thousand, so only the
  rows in view are on the page.
-->
<script lang="ts">
  import { Search } from 'lucide'
  import {
    knownIcons,
    loadCatalog,
    searchIcons,
  } from '../../domain/icon-catalog'
  import { colorValue, type TrackerColor } from '../../domain/colors'
  import type { TrackerIcon } from '../../domain/icons'
  import { keyName } from '../../state/input.svelte'
  import Icon from '../../ui/Icon.svelte'

  interface Props {
    value: TrackerIcon
    color: TrackerColor
    onselect: (icon: TrackerIcon) => void
  }

  let { value, color, onselect }: Props = $props()

  const CELL = 40
  /** Rows kept ready above and below, for fast scrolling. */
  const SPARE = 5
  const id = $props.id()

  let grid: HTMLElement
  let width = $state(0)
  let height = $state(0)
  let scrollTop = $state(0)

  let catalog = $state.raw(knownIcons())
  let spare = $state(0)
  let query = $state('')
  /** The icon Enter would pick, or -1. */
  let active = $state(-1)

  $effect(() => {
    let isGone = false
    loadCatalog().then(
      (icons) => {
        if (isGone) return
        catalog = icons
        selectBest()
      },
      // The starters stay.
      () => undefined,
    )
    // Only what shows is drawn at first, to open without a pause.
    const opening = grid.closest('dialog')?.getAnimations() ?? []
    Promise.allSettled(opening.map(({ finished }) => finished)).then(() => {
      spare = SPARE
    })
    return () => (isGone = true)
  })

  /** book-open → Book open */
  const titleOf = ({ name }: TrackerIcon) =>
    name.charAt(0).toUpperCase() + name.slice(1).replaceAll('-', ' ')

  const isSearching = $derived(query.trim() !== '')
  const icons = $derived(searchIcons(catalog, query))
  const columns = $derived(Math.max(5, Math.floor(width / CELL)))
  const firstRow = $derived(Math.max(0, Math.floor(scrollTop / CELL) - spare))
  const rowCount = $derived(Math.ceil(height / CELL) + 1 + 2 * spare)
  const visible = $derived(
    icons
      .slice(firstRow * columns, (firstRow + rowCount) * columns)
      .map((icon, offset) => ({
        icon,
        title: titleOf(icon),
        index: firstRow * columns + offset,
      })),
  )
  const summary = $derived.by(() => {
    if (!isSearching) return ''
    return `${icons.length} ${icons.length === 1 ? 'match' : 'matches'}`
  })

  function selectBest() {
    active = isSearching && icons.length ? 0 : -1
  }

  function search(text: string) {
    query = text
    selectBest()
    grid.scrollTop = 0
  }

  function pick(index: number) {
    const icon = icons[index]
    if (icon) onselect({ name: icon.name, node: icon.node })
  }

  function moveTo(index: number) {
    active = Math.max(0, Math.min(icons.length - 1, index))
    const top = Math.floor(active / columns) * CELL
    if (top < grid.scrollTop) grid.scrollTop = top
    else if (top + CELL > grid.scrollTop + height) {
      grid.scrollTop = top + CELL - height
    }
  }

  function onkeydown(
    event: KeyboardEvent & { currentTarget: HTMLInputElement },
  ) {
    const steps: Record<string, number> = {
      up: -columns,
      down: columns,
      left: -1,
      right: 1,
    }
    const key = keyName(event)
    const step = steps[key]
    const { selectionStart, value: text } = event.currentTarget
    // Sideways, the text comes first.
    const isEditing =
      Math.abs(step ?? 0) === 1 &&
      (active < 0 || selectionStart !== text.length)

    if (step && !isEditing) {
      event.preventDefault()
      moveTo(active < 0 ? 0 : active + step)
    } else if (key === 'enter') {
      event.preventDefault()
      pick(active)
    } else if (key === 'esc' && query) {
      event.preventDefault()
      search('')
    }
  }
</script>

<label
  class="flex h-10 items-center gap-2.5 rounded-[10px] bg-cell px-[13px] transition-colors duration-140 focus-within:bg-hover"
>
  <span class="text-muted"><Icon node={Search} /></span>
  <input
    class="h-full min-w-0 flex-1"
    value={query}
    placeholder="Search icons"
    autocomplete="off"
    spellcheck="false"
    role="combobox"
    aria-label="Search icons"
    aria-expanded="true"
    aria-controls="{id}-grid"
    aria-activedescendant={active < 0 ? undefined : `${id}-${active}`}
    oninput={(event) => search(event.currentTarget.value)}
    {onkeydown}
  />
  <span class="text-[13px] tabular-nums" role="status">{summary}</span>
</label>

<div
  bind:this={grid}
  bind:clientWidth={width}
  bind:clientHeight={height}
  id="{id}-grid"
  class="grid-frame relative -mx-2 -mt-1.5 overflow-y-auto overscroll-contain"
  role="listbox"
  tabindex="-1"
  aria-label="Icons"
  onscroll={() => (scrollTop = grid.scrollTop)}
>
  <div
    class="relative"
    style:height="{Math.ceil(icons.length / columns) * CELL}px"
  >
    {#each visible as { icon, title, index } (icon.name)}
      <button
        type="button"
        id="{id}-{index}"
        class={[
          'absolute grid h-10 place-items-center rounded-[9px] ',
          icon.name === value.name
            ? 'bg-tint/18 text-tint'
            : 'text-ink/75 hover:bg-active hover:text-ink',
          index === active &&
            'shadow-[inset_0_0_0_1.75px_var(--color-ink)] forced-colors:outline-2 forced-colors:-outline-offset-4',
        ]}
        style:--tint={icon.name === value.name ? colorValue(color) : undefined}
        style:width="{100 / columns}%"
        style:left="{((index % columns) * 100) / columns}%"
        style:top="{Math.floor(index / columns) * CELL}px"
        tabindex="-1"
        role="option"
        aria-selected={icon.name === value.name}
        aria-setsize={icons.length}
        aria-posinset={index + 1}
        aria-label={title}
        data-tip={title}
        onclick={() => pick(index)}
      >
        <Icon node={icon.node} size={19} />
      </button>
    {/each}
  </div>
  {#if !icons.length}
    <p class="px-2.5 py-[22px] text-muted">
      No icon for that. Try a simpler word.
    </p>
  {/if}
</div>

<style>
  .grid-frame {
    height: clamp(120px, calc(100dvh - 420px), 200px);
    contain: strict;
    scrollbar-gutter: stable;
  }

  @media (max-width: 480px) {
    .grid-frame {
      height: clamp(120px, calc(100dvh - 480px), 200px);
    }
  }
</style>
