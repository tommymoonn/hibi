<!--
  A habit's or a tracker's settings. Asking whether to delete it happens in the
  same dialog, which changes size around the question and back again.
-->
<script lang="ts">
  import { journal } from '../state/journal.svelte'
  import { type DialogRequest, screen } from '../state/screen.svelte'
  import DeleteQuestion from '../ui/DeleteQuestion.svelte'
  import Modal from '../ui/Modal.svelte'
  import HabitSettings from './habit/HabitSettings.svelte'
  import { removeWithUndo } from './remove'
  import TrackerSettings from './tracker/TrackerSettings.svelte'

  const nameOf = (dialog: DialogRequest) =>
    dialog.kind === 'habit' ? dialog.habit.name : dialog.tracker.name
  const count = (length: number) =>
    length === 1 ? '1 habit' : `${length} habits`
</script>

<Modal
  content={screen.dialog}
  label={(dialog) =>
    screen.isDeleting ? `Delete ${dialog.kind}?` : `Edit ${nameOf(dialog)}`}
  look={screen.isDeleting ? 'alert' : 'settings'}
  onclose={() => screen.back()}
>
  {#snippet children(dialog)}
    {#if screen.hasSettings}
      <div class="view" hidden={screen.isDeleting}>
        {#if dialog.kind === 'habit'}
          <HabitSettings habit={dialog.habit} onclose={() => screen.back()} />
        {:else}
          <TrackerSettings
            tracker={dialog.tracker}
            onclose={() => screen.back()}
          />
        {/if}
      </div>
    {/if}
    {#if screen.isDeleting}
      <div class="view">
        {#if dialog.kind === 'habit'}
          {const { habit } = dialog}
          <DeleteQuestion
            kind="habit"
            name={habit.name}
            text="will be deleted, with its stats and notes."
            oncancel={() => screen.back()}
            ondelete={() =>
              removeWithUndo(habit.name, () => journal.removeHabit(habit))}
          />
        {:else}
          {const { tracker } = dialog}
          {const { length } = tracker.everyHabit}
          <DeleteQuestion
            kind="tracker"
            name={tracker.name}
            text={length
              ? `and its ${count(length)} will be deleted, with all stats and notes.`
              : 'will be deleted. It has no habits in it.'}
            oncancel={() => screen.back()}
            ondelete={() =>
              removeWithUndo(
                length ? `${tracker.name} and ${count(length)}` : tracker.name,
                () => journal.removeTracker(tracker),
              )}
          />
        {/if}
      </div>
    {/if}
  {/snippet}
</Modal>

<style>
  .view {
    transition: opacity 180ms var(--ease-out);

    @starting-style {
      opacity: 0;
    }
  }

  :global([data-input='keys']) .view {
    transition: none;
  }
</style>
