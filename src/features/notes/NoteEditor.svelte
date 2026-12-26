<!--
  A page of the diary to write on: the date in the margin, as it will be read.
  It's always the same size, so nothing moves while the words come.
-->
<script lang="ts">
  import { Trash2 } from 'lucide'
  import { colorValue } from '../../domain/colors'
  import { besideNumber, dayOfMonth, monthHeading } from '../../domain/day'
  import { clock } from '../../state/clock.svelte'
  import { keyName } from '../../state/input.svelte'
  import { journal, saving } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import type { Writing } from '../../state/writing.svelte'
  import Button from '../../ui/Button.svelte'
  import Checkmark from '../../ui/Checkmark.svelte'
  import DeleteQuestion from '../../ui/DeleteQuestion.svelte'
  import IconButton from '../../ui/IconButton.svelte'
  import KeyHint from '../../ui/KeyHint.svelte'
  import Modal from '../../ui/Modal.svelte'
  import TrackerMark from '../tracker/TrackerMark.svelte'

  let { note }: { note: Writing } = $props()

  const tracker = $derived(journal.trackerOf(note.habit))
  const isEmpty = $derived(!note.text.trim())
  const isSaved = $derived(note.isChanged && !isEmpty)

  let isDeleting = $state(false)

  function begin(field: HTMLTextAreaElement) {
    field.focus({ preventScroll: true })
    field.setSelectionRange(field.value.length, field.value.length)
  }
</script>

<svelte:window
  onkeydown={(event) => {
    const isDone = event.ctrlKey || event.metaKey
    if (keyName(event) !== 'enter' || !isDone || isDeleting) return
    if (screen.note !== note) return
    event.preventDefault()
    screen.closeNote()
  }}
/>

<div
  class="flex h-[min(540px,calc(100dvh-24px))] flex-col p-4 pt-5 sm:p-7 sm:pb-5"
>
  <div
    class="grid min-h-0 flex-1 grid-cols-[66px_minmax(0,1fr)] gap-x-3 sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-x-4"
  >
    <p class="text-[13px] leading-5 text-muted">
      <span
        class="block display-serif text-[34px] leading-8 text-ink tabular-nums"
      >
        {dayOfMonth(note.day)}
      </span>
      {besideNumber(note.day, clock.today)}
      <span class="block">{monthHeading(note.day, clock.today)}</span>
    </p>
    <div class="flex min-h-0 min-w-0 flex-col">
      <h2 class="flex h-7 flex-none items-center gap-2 text-[15px] text-muted">
        {#if tracker}<TrackerMark {tracker} />{/if}
        <span class="truncate" data-tip-clipped>{note.habit.name}</span>
      </h2>
      <!-- The scrollbar's place is kept, or its arrival would rewrap the note. -->
      <textarea
        bind:value={() => note.text, (text) => (note.text = text)}
        class="-mr-2 min-h-0 flex-1 resize-none [scrollbar-gutter:stable] overflow-y-auto overscroll-contain pt-1.5 text-[19px] leading-[1.6] wrap-anywhere caret-tint"
        style:--tint={tracker && colorValue(tracker.color)}
        placeholder="What do you want to remember?"
        aria-label="Note about {note.habit.name}"
        {@attach begin}></textarea>
    </div>
  </div>

  <!-- On a phone it goes on top, clear of the keyboard. -->
  <div
    class="flex flex-none items-center gap-2 max-sm:order-first max-sm:mb-4 sm:mt-4 sm:border-t sm:border-line sm:pt-4"
  >
    <p class="mr-auto grid min-w-0 items-center text-sm" role="status">
      {#if saving.hasFailed}
        <span class="text-danger">Not saved. Copy your words first</span>
      {:else}
        <span class={['state text-muted', { gone: isSaved }]}>
          Saves as you write
        </span>
        <span class={['state flex items-center gap-1.5', { gone: !isSaved }]}>
          <Checkmark drawn={isSaved} />
          Saved
        </span>
      {/if}
    </p>
    {#if note.before}
      <span class={{ invisible: !note.isChanged && !note.canRedo }}>
        <Button
          look="quiet"
          class="mr-2 text-sm"
          label={note.canRedo ? 'Redo changes' : 'Undo changes'}
          onclick={() => note.swap()}
        />
      </span>
    {/if}
    <IconButton
      icon={Trash2}
      label="Delete note"
      class="text-muted hover:text-ink"
      isDisabled={isEmpty}
      onclick={() => (isDeleting = true)}
    />
    <span class="mr-2 ml-1 text-[13px] text-muted max-sm:hidden touch:hidden">
      <KeyHint keys={['ctrl', 'enter']} label="" />
    </span>
    <Button look="primary" label="Done" onclick={() => screen.closeNote()} />
  </div>
</div>

<Modal
  content={isDeleting || null}
  label={() => 'Delete note?'}
  look="alert"
  onclose={() => (isDeleting = false)}
>
  <DeleteQuestion
    kind="note"
    text="You can’t get it back afterwards."
    oncancel={() => (isDeleting = false)}
    ondelete={() => {
      isDeleting = false
      screen.closeNote(true)
    }}
  />
</Modal>

<style>
  /* Both in one place, so the words change once and move nothing. */
  .state {
    grid-area: 1 / 1;
    transition:
      opacity 140ms ease,
      visibility 140ms;
  }

  .gone {
    visibility: hidden;
    opacity: 0;
  }
</style>
