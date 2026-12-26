<!-- One note. The words lead; which habit they're about stays quiet above. -->
<script lang="ts">
  import { PenLine } from 'lucide'
  import type { Day } from '../../domain/day'
  import type { Habit, Tracker } from '../../domain/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import IconButton from '../../ui/IconButton.svelte'
  import { stats } from '../stats/stats.svelte'
  import TrackerMark from '../tracker/TrackerMark.svelte'
  import NoteText from './NoteText.svelte'

  interface Props {
    tracker: Tracker
    habit: Habit
    day: Day
    note: string
    find: string
  }

  let { tracker, habit, day, note, find }: Props = $props()
</script>

<article class="entry min-w-0" aria-label={habit.name}>
  <div class="mb-0.5 flex h-6 items-center gap-1.5">
    <button
      type="button"
      class="flex min-w-0 items-center gap-2 text-sm text-muted decoration-1 underline-offset-4 pressable hover:text-ink hover:underline"
      data-tip="Open in Stats"
      onclick={() => {
        stats.show(habit)
        screen.showTab('stats')
        screen.scroller?.scrollTo({ top: 0 })
      }}
    >
      <TrackerMark {tracker} />
      <span class="truncate" data-tip-clipped>{habit.name}</span>
    </button>
    <div class="edit -my-1 flex-none">
      <IconButton
        icon={PenLine}
        size="sm"
        label="Edit note: {habit.name}"
        tip="Edit note"
        onclick={() => screen.openNote(habit, day)}
      />
    </div>
  </div>
  <NoteText {note} {find} isReading />
</article>

<style>
  .edit {
    transition: opacity 100ms ease;
  }

  @media (hover: hover) {
    .entry:not(:hover, :focus-within) .edit {
      opacity: 0;
    }
  }
</style>
