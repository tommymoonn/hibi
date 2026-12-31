<script lang="ts">
  import { Archive, ArchiveRestore, ChevronLeft, Trash2 } from 'lucide'
  import { cadence, type Plan } from '../../domain/cadence'
  import { colorValue } from '../../domain/colors'
  import { shortDate } from '../../domain/day'
  import type { Habit } from '../../domain/journal.svelte'
  import { allRuns, firstDay, planKept, runLength } from '../../domain/progress'
  import { clock } from '../../state/clock.svelte'
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import Info from '../../ui/Info.svelte'
  import NameField from '../../ui/NameField.svelte'
  import PlanSelect, { PLAN_INFO } from '../habit/PlanSelect.svelte'
  import TrackerSelect from '../habit/TrackerSelect.svelte'
  import WeekdayPicks from '../habit/WeekdayPicks.svelte'
  import { bringBack, retire } from '../remove'
  import HabitNotes from './HabitNotes.svelte'
  import LongestRuns from './LongestRuns.svelte'
  import { period } from './period.svelte'
  import { stats } from './stats.svelte'
  import WeekBars from './WeekBars.svelte'
  import WeekdayBars from './WeekdayBars.svelte'
  import YearMap from './YearMap.svelte'

  let { habit }: { habit: Habit } = $props()

  const setPlan = (plan: Plan) => habit.setPlan(plan, clock.today)

  const tracker = $derived(journal.trackerOf(habit))
  const end = $derived(habit.lastDay(clock.today))
  const kept = $derived(planKept(habit, end, period.days))
  const runs = $derived(allRuns(habit, end))
  const current = $derived(runs.find(({ isCurrent }) => isCurrent))
  const best = $derived(runs[0])

  const figures = $derived([
    {
      name: 'Plan kept',
      value: `${Math.round(kept.share * 100)}%`,
      more: `${kept.done} done, ${kept.planned} planned`,
    },
    habit.isRetired
      ? {
          name: 'Last done',
          value: habit.days.size
            ? shortDate(Math.max(...habit.days), clock.today)
            : 'Never',
          more: `Began ${shortDate(firstDay(habit, end), clock.today)}`,
        }
      : {
          name: 'Current run',
          value: current ? runLength(current) : 'None',
          more: current
            ? `Since ${shortDate(current.from, clock.today)}`
            : 'Tick it to start one',
        },
    {
      name: 'Best run',
      value: best ? runLength(best) : 'None',
      more: !best
        ? 'Nothing yet'
        : best.isCurrent
          ? 'Still going'
          : `Ended ${shortDate(best.to, clock.today)}`,
    },
  ])
</script>

<article
  class="min-w-0"
  style:--tint={tracker && colorValue(tracker.color)}
  aria-label={habit.name}
>
  <div class="lg:hidden">
    <Button
      look="quiet"
      class="mb-3 -ml-1"
      icon={ChevronLeft}
      label="All habits"
      onclick={() => stats.show(null)}
    />
  </div>

  <header class="grid gap-y-7">
    <div>
      {#key habit}
        <NameField
          label="Name"
          class="text-[36px] leading-[1.1] lg:text-[40px]"
          maxlength={60}
          value={habit.name}
          onrename={(name) => (habit.name = name)}
        />
      {/key}
      <div class="mt-3 flex flex-wrap items-center gap-2">
        {#if habit.retiredOn === undefined}
          <TrackerSelect {habit} class="w-[176px] max-sm:flex-1" />
          <PlanSelect
            class="h-10 w-[176px] rounded-[10px] bg-cell max-sm:flex-1"
            plan={habit.plan}
            onselect={setPlan}
          />
          <WeekdayPicks
            class="w-[248px] max-sm:w-full"
            plan={habit.plan}
            onselect={setPlan}
          />
          <span class="max-sm:hidden"><Info text={PLAN_INFO} /></span>
        {:else}
          <p class="flex h-10 items-center text-muted">
            {tracker?.name} · {cadence(habit.plan)} · Retired {shortDate(
              habit.retiredOn,
              clock.today,
            )}
          </p>
        {/if}
        <div class="flex gap-2 max-sm:w-full sm:ml-auto">
          {#if habit.isRetired}
            <Button
              icon={ArchiveRestore}
              label="Bring back"
              onclick={() => bringBack(habit)}
            />
          {:else}
            <Button
              icon={Archive}
              label="Retire"
              onclick={() => retire(habit)}
            />
          {/if}
          <Button
            icon={Trash2}
            label="Delete"
            onclick={() => screen.askToDelete({ kind: 'habit', habit })}
          />
        </div>
      </div>
    </div>
    <dl class="grid grid-cols-3 gap-x-4 sm:max-w-[600px]">
      {#each figures as { name, value, more } (name)}
        <div class="min-w-0">
          <dt class="text-[13px] text-muted">{name}</dt>
          <dd
            class="display-serif text-[28px] leading-[1.2] tabular-nums sm:text-[34px]"
          >
            {value}
          </dd>
          <dd class="text-[13px] text-muted">{more}</dd>
        </div>
      {/each}
    </dl>
  </header>

  <section class="mt-8" aria-label="Past year"><YearMap {habit} /></section>

  <div class="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
    <section class="min-w-0" aria-label="Each week">
      <WeekBars {habit} />
    </section>

    <section aria-label="Each weekday"><WeekdayBars {habit} /></section>
    <HabitNotes {habit} />

    <section aria-label="Longest runs"><LongestRuns {runs} /></section>
  </div>
</article>
