<!--
  Every habit by tracker, to choose one or all of them. It holds still while
  the page beside it scrolls.
-->
<script lang="ts">
  import { ChevronRight, type IconNode } from 'lucide'
  import type { Snippet } from 'svelte'
  import type { Habit, Tracker } from '../domain/journal.svelte'
  import { journal } from '../state/journal.svelte'
  import Icon from '../ui/Icon.svelte'
  import Grip from './list/Grip.svelte'
  import { reorder } from './list/reorder.svelte'
  import Slot from './list/Slot.svelte'
  import TrackerMark from './tracker/TrackerMark.svelte'

  interface Props {
    icon: IconNode
    /** At the end of each row. */
    figure: Snippet<[Habit]>
    /** A second line, on a phone. */
    detail?: Snippet<[Habit]>
    /** Null for all of them. */
    chosen: Habit | null
    onselect: (habit: Habit | null) => void
  }

  let { icon, figure, detail, chosen, onselect }: Props = $props()

  /** The page header's height with its fade, and the shortcuts' at the foot. */
  const HEADER = 106
  const FOOT = 76

  const row =
    'flex min-h-9 w-full items-center gap-[11px] rounded-[9px] px-3 pressable'
  const look = (isChosen: boolean) =>
    isChosen ? 'bg-surface text-ink' : 'text-muted hover:text-ink'

  /** One too tall for the window scrolls until its end shows, and holds there. */
  function pin(element: HTMLElement) {
    const scroller = element.closest('[data-scroller]')
    if (!scroller) return
    const observer = new ResizeObserver(() => {
      const room = scroller.clientHeight - element.offsetHeight - FOOT
      element.style.top = `${Math.min(HEADER, room)}px`
    })
    observer.observe(scroller)
    observer.observe(element)
    return () => observer.disconnect()
  }
</script>

<nav class="-mx-3 lg:sticky" aria-label="Habits" {@attach pin}>
  <button
    type="button"
    class={[row, look(!chosen), 'font-medium max-lg:hidden']}
    aria-current={!chosen || undefined}
    data-chosen={!chosen || undefined}
    onclick={() => onselect(null)}
  >
    <span class="grid size-5 flex-none place-items-center">
      <Icon node={icon} />
    </span>
    All habits
  </button>

  {#snippet item(habit: Habit, tracker: Tracker | undefined)}
    {const isChosen = $derived(chosen === habit)}
    <button
      type="button"
      class={[row, look(isChosen), 'relative max-lg:py-2 max-lg:text-ink']}
      data-glide={habit.id}
      data-habit
      hidden={reorder.habit?.item === habit}
      {@attach !habit.isRetired && reorder.liftHabit(habit)}
      aria-current={isChosen || undefined}
      data-chosen={isChosen || undefined}
      onclick={() => onselect(habit)}
    >
      {#if !habit.isRetired}<Grip top={12} />{/if}
      {#if tracker}<TrackerMark {tracker} />{/if}
      <span class="min-w-0 flex-1">
        <span class="block truncate font-medium" data-tip-clipped>
          {habit.name}
        </span>
        {#if detail}
          <span class="block text-[13px] text-muted lg:hidden">
            {@render detail(habit)}
          </span>
        {/if}
      </span>
      <span class="flex-none tabular-nums">{@render figure(habit)}</span>
      <span class="text-muted lg:hidden"><Icon node={ChevronRight} /></span>
    </button>
  {/snippet}

  {#each journal.trackers.filter((t) => t.habits.length) as tracker (tracker)}
    <div class="habit-group" data-glide data-tracker={tracker.id}>
      {#each reorder.habitsOf(tracker) as habit (habit)}
        {#if habit}
          {@render item(habit, tracker)}
        {:else if reorder.habit}
          <Slot height={reorder.habit.height} lands={reorder.habit.item.id} />
        {/if}
      {/each}
    </div>
  {/each}
  {#if journal.retired.length}
    <div class="habit-group" data-glide>
      <p class="flex h-8 items-center text-[13px] text-muted lg:px-3">
        Retired
      </p>
      {#each journal.retired as habit (habit)}
        {@render item(habit, journal.trackerOf(habit))}
      {/each}
    </div>
  {/if}
</nav>
