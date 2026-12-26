<!-- What was written about one habit, newest first. -->
<script lang="ts">
  import { PenLine } from 'lucide'
  import { dateName } from '../../domain/day'
  import type { Habit } from '../../domain/journal.svelte'
  import { clock } from '../../state/clock.svelte'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import IconButton from '../../ui/IconButton.svelte'
  import NoteText from '../notes/NoteText.svelte'

  let { habit }: { habit: Habit } = $props()

  const FEW = 5
  let more = $state.raw<{ habit: Habit; shown: number } | null>(null)
  const shown = $derived(more?.habit === habit ? more.shown : FEW)
  const notes = $derived(screen.notesOf(habit))
  const hasToday = $derived(!!screen.noteOf(habit, clock.today))
</script>

<section class="min-w-0" aria-label="Notes">
  <div class="flex items-center justify-between">
    <h3 class="text-[13px] text-muted">Notes</h3>
    <span class={{ invisible: habit.isRetired }}>
      <Button
        look="quiet"
        class="text-[13px]"
        label={hasToday ? 'Edit today’s note' : 'Write a note for today'}
        onclick={() => screen.openNote(habit, clock.today)}
      />
    </span>
  </div>
  {#each notes.slice(0, shown) as [day, note] (`${habit.id} ${day}`)}
    <div
      class="entry relative grid gap-x-5 border-line py-2.5 pr-9 not-first-of-type:border-t sm:grid-cols-[104px_minmax(0,1fr)]"
      data-glide
    >
      <span class="text-muted">{dateName(day, clock.today)}</span>
      <NoteText {note} />
      <div class="edit absolute top-1.5 right-0">
        <IconButton
          icon={PenLine}
          size="sm"
          label="Edit note"
          onclick={() => screen.openNote(habit, day)}
        />
      </div>
    </div>
  {:else}
    <p class="py-2.5">Nothing written about this one yet.</p>
  {/each}
  {#if notes.length > shown}
    <Button
      look="quiet"
      label="Show older notes"
      onclick={() => (more = { habit, shown: shown + 10 })}
    />
  {/if}
</section>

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
