<script lang="ts">
  import { dayTitle, weekday } from '../domain/day'
  import { calendar } from '../state/calendar.svelte'
  import { clock } from '../state/clock.svelte'
  import { journal } from '../state/journal.svelte'
  import { screen, type Tab } from '../state/screen.svelte'
  import { reveal } from '../motion'
  import { list } from './list/list.svelte'

  let element: HTMLElement

  /** The list is named after its day instead. */
  const titles: Partial<Record<Tab, string>> = {
    stats: 'Stats',
    notes: 'Notes',
  }
  const title = $derived(titles[screen.tab])

  const name = $derived(dayTitle(screen.day, clock.today))
  const isDone = $derived(journal.isDone(screen.day))
  const isLate = $derived(!title && screen.isToday && clock.isLate)

  $effect(() => {
    if (list.lastTick?.finished === 'day') reveal(element)
  })
</script>

<svelte:head>
  <title>{title ?? (screen.isToday ? 'Tonight' : name)} – Hibi</title>
</svelte:head>

<div class="relative flex items-baseline gap-5">
  <h1
    bind:this={element}
    tabindex="-1"
    class="display-serif text-[clamp(25px,8.4vw,34px)] leading-none whitespace-nowrap sm:-mt-[5px] sm:text-[56px]"
  >
    {#if title}
      {title}
      <!-- The italics are only cut for these words: see scripts/subset-fonts.py. -->
    {:else if isDone && screen.isToday}
      Done <em class="max-[340px]:hidden">for tonight</em>
    {:else if isDone}
      {name}, <em>done</em>
    {:else}
      {screen.isToday ? 'Tonight' : name}
    {/if}
  </h1>
  {#if isLate}
    <!-- On a phone it goes in the gap below, which is there anyway. -->
    <p
      class="whitespace-nowrap text-muted max-sm:absolute max-sm:top-full max-sm:left-0 max-sm:mt-1 max-sm:text-[13px] max-sm:leading-4"
    >
      Still {weekday(clock.today)} until {calendar.dayEndsAt}am
    </p>
  {/if}
</div>
