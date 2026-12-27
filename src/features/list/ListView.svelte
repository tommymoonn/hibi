<script lang="ts">
  import {
    hasModifier,
    input,
    isTyping,
    keyName,
  } from '../../state/input.svelte'
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import { shortcuts } from '../../state/shortcuts.svelte'
  import AddTracker from './AddTracker.svelte'
  import { list } from './list.svelte'
  import Measures from './Measures.svelte'
  import { reorder } from './reorder.svelte'
  import Slot from './Slot.svelte'
  import TrackerSection from './TrackerSection.svelte'

  /** Even rows of columns, so that one tracker is rarely left alone. */
  const columns = $derived.by(() => {
    const { length } = journal.trackers
    return length === 5 || length === 6 ? 3 : 4
  })

  function showDay(daysBack: number) {
    screen.showDay(daysBack)
    list.focusCursor()
  }

  function openNote() {
    list.focusCursor()
    if (list.cursor) screen.openNote(list.cursor, screen.day)
  }

  function toggle() {
    if (list.cursor) list.toggle(list.cursor)
    list.focusCursor()
  }

  const actions: Record<string, () => void> = {
    a: () => list.addHabit(),
    t: () => list.addTracker(),
    m: () => {
      const first = document.querySelector<HTMLElement>('[data-measure] input')
      if (first) first.focus()
      else list.addMeasure()
    },
    n: openNote,
    e: () => {
      if (list.cursor) {
        screen.openSettings({ kind: 'habit', habit: list.cursor })
      }
    },
    left: () => showDay(screen.daysBack + 1),
    right: () => showDay(screen.daysBack - 1),
  }

  /** After the mouse, the first of these only shows where the cursor is. */
  const cursorActions: Record<string, () => void> = {
    up: () => list.moveCursor(-1),
    down: () => list.moveCursor(1),
    space: toggle,
    enter: toggle,
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || isTyping(event)) return
    if (screen.dialog || screen.note) return

    const key = keyName(event)
    const isArrow = ['up', 'down', 'left', 'right'].includes(key)
    if (event.altKey && !event.ctrlKey && !event.metaKey && isArrow) {
      event.preventDefault()
      input.useKeys()
      if (list.cursor) list.carry(list.cursor, key)
    }
    if (hasModifier(event)) return
    const isPressing = key === 'space' || key === 'enter'
    // Holding a key down moves the cursor, and does nothing else.
    if (event.repeat && key !== 'up' && key !== 'down') {
      event.preventDefault()
      return
    }
    if (isPressing && event.target instanceof HTMLButtonElement) return

    const action = shortcuts.allows(key) ? actions[key] : undefined
    const cursorAction = cursorActions[key]
    if (!action && !cursorAction) return
    event.preventDefault()
    const wasUsingKeys = input.useKeys()
    if (action) action()
    else if (wasUsingKeys) cursorAction?.()
    else list.focusCursor()
  }
</script>

<svelte:window {onkeydown} />

<main class="pb-10 lg:pt-3.5">
  {#if !journal.habits.length}
    <p class="max-w-[52ch] pb-5 text-muted">
      {journal.trackers.length
        ? 'Add something you want to do regularly. Tick it off each evening.'
        : 'Trackers group your habits. Add one to start.'}
    </p>
  {/if}
  <div
    class="grid items-start gap-x-9 gap-y-8 sm:grid-cols-2 lg:grid-cols-[repeat(var(--columns),minmax(0,1fr))]"
    style:--columns={columns}
  >
    {#each reorder.trackers as tracker, index (tracker)}
      {#if tracker}
        <TrackerSection {tracker} {index} />
      {:else if reorder.tracker}
        <Slot
          height={reorder.tracker.height}
          lands={reorder.tracker.item.id}
          outline="-mx-3"
        />
      {/if}
    {/each}
    {#if list.adding === 'tracker'}<AddTracker />{/if}
  </div>
  <Measures {columns} />
  <p class="sr-only" role="status">{list.news}</p>
</main>
