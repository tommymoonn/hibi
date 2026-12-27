<!--
  A habit's, a tracker's or a measure's settings. Asking whether to delete it
  happens in the same dialog, which changes size around the question and back.
-->
<script lang="ts">
  import { journal } from '../state/journal.svelte'
  import { type DialogRequest, screen } from '../state/screen.svelte'
  import DeleteQuestion from '../ui/DeleteQuestion.svelte'
  import Modal from '../ui/Modal.svelte'
  import HabitSettings from './habit/HabitSettings.svelte'
  import MeasureSettings from './measure/MeasureSettings.svelte'
  import { removeWithUndo } from './remove'
  import TrackerSettings from './tracker/TrackerSettings.svelte'

  function nameOf(dialog: DialogRequest) {
    if (dialog.kind === 'habit') return dialog.habit.name
    return dialog.kind === 'tracker' ? dialog.tracker.name : dialog.measure.name
  }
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
        {:else if dialog.kind === 'measure'}
          <MeasureSettings
            measure={dialog.measure}
            onclose={() => screen.back()}
          />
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
        {:else if dialog.kind === 'measure'}
          {const { measure } = dialog}
          <DeleteQuestion
            kind="measure"
            name={measure.name}
            text="will be deleted, with every number in it."
            oncancel={() => screen.back()}
            ondelete={() =>
              removeWithUndo(measure.name, () =>
                journal.removeMeasure(measure),
              )}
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
