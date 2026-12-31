<!-- A blank to fill in, so that it never looks like something to tick. -->
<script lang="ts">
  import { SlidersHorizontal } from 'lucide'
  import { shortDate } from '../../domain/day'
  import type { Measure } from '../../domain/journal.svelte'
  import { goalInWords, withUnit } from '../../domain/measure'
  import { clock } from '../../state/clock.svelte'
  import { screen } from '../../state/screen.svelte'
  import IconButton from '../../ui/IconButton.svelte'
  import AmountField from '../measure/AmountField.svelte'
  import { list } from './list.svelte'
  import { reorder } from './reorder.svelte'

  let { measure }: { measure: Measure } = $props()

  const goal = $derived(goalInWords(measure))

  /** Enter goes from one blank to the next, and back to the habits after. */
  function next(field: HTMLInputElement) {
    const fields = [
      ...document.querySelectorAll<HTMLInputElement>('.blank input'),
    ]
    const after = fields[fields.indexOf(field) + 1]
    if (after) after.focus()
    else {
      field.blur()
      list.focusCursor()
    }
  }
</script>

<div
  class="cell min-w-0"
  data-glide={measure.id}
  data-measure={measure.isRetired ? undefined : ''}
  hidden={reorder.measure?.item === measure}
  {@attach !measure.isRetired && reorder.liftMeasure(measure, '.measure-name')}
>
  <div class="flex h-[30px] items-center justify-between gap-2">
    <span
      class={[
        'measure-name grow truncate font-medium text-muted select-none',
        { 'cursor-grab': !measure.isRetired },
      ]}
      data-tip-clipped
    >
      {measure.name}
    </span>
    <span class="settings -mr-2 flex-none">
      <IconButton
        icon={SlidersHorizontal}
        size="sm"
        label="Settings: {measure.name}"
        tip="Measure settings"
        onclick={() => screen.openSettings({ kind: 'measure', measure })}
      />
    </span>
  </div>
  <label class="blank flex cursor-text items-baseline gap-2 pb-1">
    <AmountField
      class="h-11 display-serif text-[34px] leading-[44px] sm:text-[38px]"
      label={withUnit(measure.name, measure)}
      amount={measure.on(screen.day)}
      onset={(amount) => measure.enter(screen.day, amount)}
      onenter={next}
    />
    <span class="flex-none text-muted">{measure.unit}</span>
  </label>
  <!-- Keeps its line without a goal, or setting one would move the page. -->
  <p class="mt-1.5 h-5 truncate text-[13px] leading-5 text-muted">
    {#if measure.retiredOn !== undefined}
      Retired {shortDate(measure.retiredOn, clock.today)}
    {:else}
      {goal && `Goal ${goal}`}
    {/if}
  </p>
</div>

<style>
  .blank {
    border-bottom: 1.5px solid var(--color-edge);

    &:focus-within {
      border-color: var(--color-ink);
    }
  }

  .settings {
    transition: opacity 100ms ease;
  }

  @media (hover: hover) {
    .cell:not(:hover, :has(button:focus-visible)) .settings {
      opacity: 0;
    }

    .blank:hover:not(:focus-within) {
      border-color: var(--color-outline);
    }
  }
</style>
