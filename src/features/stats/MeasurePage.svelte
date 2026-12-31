<script lang="ts">
  import { Archive, ArchiveRestore, ChevronLeft, Trash2 } from 'lucide'
  import { dateName, shortDate } from '../../domain/day'
  import type { Measure } from '../../domain/journal.svelte'
  import {
    average,
    entriesWithin,
    goalStatus,
    inFigures,
    latest,
    roundly,
  } from '../../domain/measure'
  import { clock } from '../../state/clock.svelte'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import NameField from '../../ui/NameField.svelte'
  import GoalNumbers from '../measure/GoalNumbers.svelte'
  import GoalSelect from '../measure/GoalSelect.svelte'
  import UnitField from '../measure/UnitField.svelte'
  import { bringBack, retire } from '../remove'
  import MeasureChart from './MeasureChart.svelte'
  import { period } from './period.svelte'
  import { stats } from './stats.svelte'

  let { measure }: { measure: Measure } = $props()

  const entries = $derived(entriesWithin(measure, clock.today, period.days))
  const last = $derived(latest(measure, clock.today))
  const over = $derived(
    period.days === 365 ? 'Over the year' : `Over ${period.days} days`,
  )
  const change = $derived.by(() => {
    if (entries.length < 2) return ''
    const by = entries.at(-1)![1] - entries[0]![1]
    return `${by > 0 ? '+' : by < 0 ? '−' : ''}${inFigures(Math.abs(by))}`
  })

  /** The same four, whatever is measured. */
  const figures = $derived([
    {
      name: 'Latest',
      value: last ? inFigures(last[1]) : '',
      unit: measure.unit,
      more: last ? dateName(last[0], clock.today) : 'Nothing yet',
    },
    {
      name: 'Average',
      value: entries.length ? roundly(average(entries)) : '',
      unit: measure.unit,
      more: over,
    },
    { name: 'Change', value: change, unit: measure.unit, more: over },
    {
      name: 'Goal',
      value: measure.target.map(inFigures).join('–'),
      // Two numbers leave no room for it.
      unit: measure.target.length === 1 ? measure.unit : '',
      more: goalStatus(measure, clock.today),
    },
  ])
</script>

<article class="min-w-0" aria-label={measure.name}>
  <div class="lg:hidden">
    <Button
      look="quiet"
      class="mb-3 -ml-1"
      icon={ChevronLeft}
      label="All stats"
      onclick={() => stats.show(null)}
    />
  </div>

  <header class="grid gap-y-7">
    <div>
      {#key measure}
        <NameField
          label="Name"
          class="text-[36px] leading-[1.1] lg:text-[40px]"
          maxlength={40}
          value={measure.name}
          onrename={(name) => (measure.name = name)}
        />
      {/key}
      <div class="mt-3 flex items-start gap-2 max-sm:flex-wrap">
        <!-- Room for the numbers where they need a line of their own. -->
        <div
          class="flex flex-1 flex-wrap content-start items-center gap-2 max-[80rem]:min-h-[88px] max-sm:basis-full"
        >
          {#if measure.retiredOn === undefined}
            <UnitField {measure} class="w-[88px]" />
            <GoalSelect {measure} class="w-[176px] max-sm:flex-1" />
            <GoalNumbers {measure} />
          {:else}
            <p class="flex h-10 items-center text-muted">
              Retired {shortDate(measure.retiredOn, clock.today)}
            </p>
          {/if}
        </div>
        <Button
          icon={measure.isRetired ? ArchiveRestore : Archive}
          label={measure.isRetired ? 'Bring back' : 'Retire'}
          onclick={() => (measure.isRetired ? bringBack : retire)(measure)}
        />
        <Button
          icon={Trash2}
          label="Delete"
          onclick={() => screen.askToDelete({ kind: 'measure', measure })}
        />
      </div>
    </div>
    <dl
      class="grid grid-cols-2 gap-x-4 gap-y-5 sm:max-w-[800px] sm:grid-cols-4"
    >
      {#each figures as { name, value, unit, more } (name)}
        <div class="min-w-0">
          <dt class="text-[13px] text-muted">{name}</dt>
          <dd
            class="truncate display-serif text-[28px] leading-[1.2] tabular-nums sm:text-[34px]"
          >
            {value || (name === 'Goal' ? 'None' : '–')}
            {#if value && unit}
              <span class="-ml-0.5 text-[20px] text-muted">{unit}</span>
            {/if}
          </dd>
          <dd class="text-[13px] text-muted">{more}</dd>
        </div>
      {/each}
    </dl>
  </header>

  <section class="mt-8" aria-label="Over time">
    <MeasureChart {measure} {entries} />
  </section>
</article>
