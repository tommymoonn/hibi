<script lang="ts">
  import { PenLine, SlidersHorizontal } from 'lucide'
  import { cadence } from '../../domain/cadence'
  import { shortDate } from '../../domain/day'
  import type { Habit } from '../../domain/journal.svelte'
  import { tidyNote } from '../../domain/note'
  import { clock } from '../../state/clock.svelte'
  import { screen } from '../../state/screen.svelte'
  import Checkmark from '../../ui/Checkmark.svelte'
  import IconButton from '../../ui/IconButton.svelte'
  import Grip from './Grip.svelte'
  import { list } from './list.svelte'
  import { reorder } from './reorder.svelte'

  let { habit }: { habit: Habit } = $props()

  const isDone = $derived(habit.isDone(screen.day))
  /** Stays said once ticked, or the rows below would jump. */
  const isMet = $derived(habit.isMet(screen.day))
  /** Not planned that day, but there for whoever does it anyway. */
  const isOff = $derived(!isMet && habit.isDayOff(screen.day))
  const line = $derived.by(() => {
    if (habit.retiredOn !== undefined) {
      return `Retired ${shortDate(habit.retiredOn, clock.today)}`
    }
    if (isMet) return 'Done for the week'
    return isOff ? cadence(habit.planOn(screen.day)) : ''
  })
  const note = $derived(screen.noteOf(habit, screen.day))
  const isCursor = $derived(list.cursor === habit)
  const tabindex = $derived(isCursor ? 0 : -1)

  const openNote = () => screen.openNote(habit, screen.day)
</script>

<div
  class={[
    'row group/row relative isolate -mx-3 my-0.5 rounded-[10px] px-3 select-none',
    { done: isDone, off: isOff, lit: isCursor && !list.adding },
  ]}
  data-glide={habit.id}
  data-habit={habit.isRetired ? undefined : ''}
  data-cursor={isCursor || undefined}
  hidden={reorder.habit?.item === habit}
  {@attach !habit.isRetired && reorder.liftHabit(habit)}
>
  {#if !habit.isRetired}<Grip top={15} />{/if}
  <div class="flex items-start gap-1">
    <!-- Pressable across the whole row, underneath the other buttons. -->
    <button
      type="button"
      class="tick flex min-h-[42px] min-w-0 flex-1 items-start gap-[13px] py-[10px] outline-none!"
      {tabindex}
      role="checkbox"
      aria-checked={isDone}
      onclick={() => list.toggle(habit)}
    >
      <span
        class="box grid size-[22px] flex-none place-items-center rounded-[7px] text-ground"
      >
        <Checkmark drawn={isDone} />
      </span>
      <span
        class="line-clamp-2 text-[17px] leading-[22px] font-medium wrap-anywhere"
        data-tip-clipped
      >
        {habit.name}
      </span>
    </button>
    <div class="actions z-1 mt-1.5 -mr-2 flex flex-none">
      <IconButton
        icon={PenLine}
        size="sm"
        label="{note ? 'Edit' : 'Write a'} note: {habit.name}"
        tip={note ? 'Edit note' : 'Write a note'}
        shortcut="n"
        {tabindex}
        onclick={openNote}
      />
      <IconButton
        icon={SlidersHorizontal}
        size="sm"
        label="Settings: {habit.name}"
        tip="Habit settings"
        shortcut="e"
        {tabindex}
        onclick={() => screen.openSettings({ kind: 'habit', habit })}
      />
    </div>
  </div>

  {#if line}
    <p class="-mt-1.5 pb-2.5 pl-[35px] text-[13px] text-(--quiet)">
      {line}
    </p>
  {/if}
  {#if note}
    <button
      type="button"
      class="relative z-1 -mt-1.5 block w-full pb-[11px] pl-[35px] text-sm leading-5 text-(--quiet) hover:text-ink"
      tabindex="-1"
      aria-label="Edit note: {note}"
      onclick={openNote}
    >
      <span class="line-clamp-2 wrap-anywhere" data-tip-clipped>
        {tidyNote(note)}
      </span>
    </button>
  {/if}
</div>

<style>
  .row {
    --quiet: var(--color-muted);
  }

  .done {
    /* Muted text would sink into the colour. */
    --quiet: color-mix(in srgb, var(--color-ink) 78%, transparent);
  }

  /* The tracker's colour wipes across the row as it's ticked. */
  .row::before {
    position: absolute;
    z-index: -1;
    inset: 0;
    border-radius: inherit;
    background: light-dark(
      oklch(from var(--tint) 0.93 calc(c * 0.24) h),
      color-mix(in oklab, var(--tint) 17%, transparent)
    );
    clip-path: inset(0 100% 0 0 round 10px);
    content: '';
    transition: clip-path 160ms var(--ease-out);
  }

  .done::before {
    clip-path: inset(0 0 0 0 round 10px);
    transition-duration: 260ms;
  }

  .tick::after {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    content: '';
  }

  /* Pressing sinks the box, and letting go is the bounce. */
  .box {
    box-shadow: inset 0 0 0 1.75px var(--color-outline);
    transition:
      background-color 120ms ease,
      box-shadow 120ms ease,
      scale 300ms
        linear(
          0,
          0.2,
          0.541,
          0.815,
          0.972,
          1.036,
          1.045,
          1.033,
          1.018,
          1.006,
          1,
          0.998,
          1
        );
  }

  .tick:active .box {
    scale: 0.84;
    transition-duration: 120ms, 120ms, 100ms;
    transition-timing-function: ease;
  }

  .off:not(.done) {
    .tick {
      color: var(--color-muted);
    }

    .box {
      box-shadow: inset 0 0 0 1.75px var(--color-edge);
    }
  }

  .done .box {
    background: var(--tint);
    box-shadow: inset 0 0 0 1.75px var(--tint);
  }

  .actions > :global(*) {
    transition: opacity 100ms ease;
  }

  @media (hover: hover) {
    .actions > :global(*:not(:focus-visible)) {
      opacity: 0;
    }

    :global([data-input='mouse']) .row:hover {
      background: light-dark(#eeeff3, #222428);

      .actions > :global(*) {
        opacity: 1;
      }
    }
  }

  /* The keyboard's row. */
  :global([data-input='keys']) {
    .row::before,
    .box,
    .tick :global(path) {
      transition: none;
    }

    .lit {
      background: light-dark(#e3e5eb, #303238);

      .actions > :global(*) {
        opacity: 1;
      }

      &:not(.done) .box {
        box-shadow: inset 0 0 0 1.75px var(--color-muted);
      }

      &:has(.tick:focus-visible) {
        outline: 2px solid var(--color-ink);
        outline-offset: -2px;
      }
    }
  }

  @media (forced-colors: active) {
    .box {
      border: 2px solid ButtonText;
    }

    .done .box {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
</style>
