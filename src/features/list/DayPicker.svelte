<!-- The day in view, which opens a calendar to go to any other. -->
<script lang="ts">
  import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide'
  import { tick } from 'svelte'
  import {
    type Day,
    dateName,
    dayOfMonth,
    mondayOf,
    monthHeading,
    monthStart,
    plainDate,
    weekdays,
  } from '../../domain/day'
  import { clock } from '../../state/clock.svelte'
  import { input, keyName } from '../../state/input.svelte'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import Icon from '../../ui/Icon.svelte'
  import IconButton from '../../ui/IconButton.svelte'
  import Popover from '../../ui/Popover.svelte'

  const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const STEPS: Record<string, number> = { left: -1, right: 1, up: -7, down: 7 }

  let element = $state<HTMLElement>()
  /** The day the keyboard is on. Its month is the one shown. */
  let active = $state<Day>(clock.today)

  const first = $derived(monthStart(active))
  const days = $derived(
    Array.from({ length: monthStart(active, 1) - first }, (_, i) => first + i),
  )
  const isThisMonth = $derived(first === monthStart(clock.today))

  const showMonth = (by: 1 | -1) =>
    (active = Math.min(clock.today, monthStart(active, by)))

  const focusActive = () =>
    element
      ?.querySelector<HTMLElement>('[tabindex="0"]')
      ?.focus({ preventScroll: true })

  async function onkeydown(event: KeyboardEvent) {
    // The list behind has its own use for every key.
    event.stopPropagation()
    input.useKeys()
    const step = STEPS[keyName(event)]
    if (!step) return
    event.preventDefault()
    active = Math.min(clock.today, active + step)
    await tick()
    focusActive()
  }
</script>

<Popover
  label="Choose a day"
  width={296}
  align="center"
  class="flex h-9 w-[132px] items-center justify-center gap-2 rounded-[10px] font-medium pressable hover:bg-hover aria-expanded:bg-hover"
  onopen={() => {
    active = screen.day
    void tick().then(focusActive)
  }}
>
  {#snippet trigger()}
    <span class="text-muted"><Icon node={CalendarDays} /></span>
    <span role="status">{plainDate(screen.day, clock.today)}</span>
  {/snippet}
  {#snippet panel(close)}
    {const choose = (day: Day) => {
      close()
      screen.showDay(clock.today - day)
    }}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div bind:this={element} class="p-1.5" {onkeydown}>
      <div class="flex items-center">
        <h2 class="mr-auto pl-2 display-serif text-[24px] leading-9">
          {monthHeading(active, clock.today)}
        </h2>
        <IconButton
          icon={ChevronLeft}
          label="Month before"
          onclick={() => showMonth(-1)}
        />
        <IconButton
          icon={ChevronRight}
          label="Month after"
          isDisabled={isThisMonth}
          onclick={() => showMonth(1)}
        />
      </div>
      <!-- Always six weeks tall, so the arrows stay under the mouse. -->
      <div
        class="mt-1 grid h-[252px] grid-cols-7 grid-rows-[24px_repeat(6,38px)] place-items-center"
      >
        {#each weekdays() as i (i)}
          <span class="text-[13px] text-muted" aria-hidden="true">
            {WEEKDAYS[i]}
          </span>
        {/each}
        {#each days as day (day)}
          {const isChosen = $derived(day === screen.day)}
          <button
            type="button"
            class={[
              'grid size-[34px] place-items-center rounded-[9px] tabular-nums pressable',
              isChosen
                ? 'bg-ink font-semibold text-ground'
                : 'enabled:hover:bg-active disabled:opacity-28',
              day === clock.today &&
                !isChosen &&
                'font-semibold shadow-[inset_0_0_0_1.5px_var(--color-outline)]',
            ]}
            style:grid-column-start={day === first
              ? first - mondayOf(first) + 1
              : undefined}
            tabindex={day === active ? 0 : -1}
            aria-label={dateName(day, clock.today)}
            aria-current={isChosen ? 'date' : undefined}
            disabled={day > clock.today}
            onclick={() => choose(day)}
          >
            {dayOfMonth(day)}
          </button>
        {/each}
      </div>
      <Button
        class="mt-2 w-full"
        label="Go to today"
        onclick={() => choose(clock.today)}
      />
    </div>
  {/snippet}
</Popover>
