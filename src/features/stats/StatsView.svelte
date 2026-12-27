<script lang="ts">
  import { clock } from '../../state/clock.svelte'
  import {
    hasModifier,
    input,
    isTyping,
    keyName,
  } from '../../state/input.svelte'
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import { shortcuts } from '../../state/shortcuts.svelte'
  import { list } from '../list/list.svelte'
  import AllHabits from './AllHabits.svelte'
  import AllMeasures from './AllMeasures.svelte'
  import HabitList from './HabitList.svelte'
  import HabitPage from './HabitPage.svelte'
  import MeasurePage from './MeasurePage.svelte'
  import { stats } from './stats.svelte'

  const isEmpty = $derived(
    !journal.everyHabit.length && !journal.measures.length,
  )

  const focusChosen = () =>
    document
      .querySelector<HTMLElement>('[data-chosen]')
      ?.focus({ preventScroll: true })

  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || isTyping(event)) return
    if (screen.dialog || screen.note || isEmpty) return
    const key = keyName(event)
    const { habit } = stats
    const isArrow = key === 'up' || key === 'down'
    if (event.altKey && !event.ctrlKey && !event.metaKey && isArrow && habit) {
      event.preventDefault()
      input.useKeys()
      list.carry(habit, key)
      focusChosen()
    }
    if (hasModifier(event)) return
    if (isArrow) {
      event.preventDefault()
      input.useKeys()
      stats.move(key === 'down' ? 1 : -1)
      focusChosen()
    } else if (key === 'n' && !event.repeat && shortcuts.allows(key)) {
      if (!habit || habit.isRetired) return
      event.preventDefault()
      input.useKeys()
      screen.openNote(habit, clock.today)
    }
  }
</script>

<svelte:window {onkeydown} />

<main class="pb-10 lg:pt-3.5">
  {#if !isEmpty}
    <div class="grid gap-x-14 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div
        class={['min-w-0', (stats.habit || stats.measure) && 'max-lg:hidden']}
      >
        <HabitList />
      </div>
      {#if stats.habit}
        <HabitPage habit={stats.habit} />
      {:else if stats.measure}
        <MeasurePage measure={stats.measure} />
      {:else if stats.current === 'measures'}
        <AllMeasures />
      {:else}
        <AllHabits />
      {/if}
    </div>
  {:else}
    <p class="text-muted">Your stats appear here once you add a habit.</p>
  {/if}
</main>
