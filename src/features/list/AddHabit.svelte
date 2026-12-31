<!--
  The last row of every tracker. It turns into the field, in the same place and
  at the same size, so adding a habit never moves anything out of the way.
-->
<script lang="ts">
  import { Plus } from 'lucide'
  import type { Plan } from '../../domain/cadence'
  import type { Tracker } from '../../domain/journal.svelte'
  import { keyName } from '../../state/input.svelte'
  import Icon from '../../ui/Icon.svelte'
  import PlanSelect from '../habit/PlanSelect.svelte'
  import WeekdayPicks from '../habit/WeekdayPicks.svelte'
  import { leaving } from './leaving'
  import { list } from './list.svelte'

  let { tracker }: { tracker: Tracker } = $props()

  let field = $state<HTMLInputElement>()
  const isOpen = $derived(list.adding === tracker)

  function setPlan(plan: Plan) {
    list.plan = plan
    if (field) focusEnd(field)
  }

  function focusEnd(input: HTMLInputElement) {
    input.focus({ preventScroll: true })
    input.setSelectionRange(input.value.length, input.value.length)
  }

  function onkeydown(event: KeyboardEvent) {
    const key = keyName(event)
    if (key === 'esc') {
      event.preventDefault()
      list.close()
    } else if (key === 'up' || key === 'down') {
      event.preventDefault()
      list.moveField(key === 'down' ? 1 : -1)
    }
  }
</script>

<div class="relative -mx-3 my-0.5 h-[42px]" data-glide>
  {#if isOpen}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <form
      class="flex h-full items-center gap-[13px] rounded-[10px] bg-surface pr-1 pl-3 shadow-[inset_0_0_0_1.5px_var(--color-edge)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-outline)]"
      data-adding
      onsubmit={(event) => {
        event.preventDefault()
        list.submit()
        field?.focus({ preventScroll: true })
      }}
      {onkeydown}
      {@attach leaving(() => list.leave())}
    >
      <span
        class="size-[22px] flex-none rounded-[7px] border-[1.75px] border-dashed border-outline"
      ></span>
      <input
        bind:this={field}
        bind:value={list.name}
        class="h-full min-w-0 flex-1 text-[17px] font-medium"
        placeholder="Read ten pages"
        aria-label="New habit in {tracker.name}"
        autocomplete="off"
        spellcheck="false"
        enterkeyhint="done"
        maxlength="60"
        {@attach focusEnd}
      />
      <!-- Under the field, over what's below: a column is too narrow for both. -->
      <div class="floating absolute inset-x-0 top-[calc(100%+6px)] z-20 p-1.5">
        <div class="flex h-10 items-center gap-1">
          <PlanSelect
            class="h-full min-w-0 flex-1 rounded-[9px]"
            plan={list.plan}
            onselect={setPlan}
          />
          <button
            class="h-full rounded-[9px] bg-ink px-4 font-medium text-ground pressable hover:bg-ink/85 active:bg-ink/75"
          >
            Add
          </button>
        </div>
        <WeekdayPicks
          class="mt-1.5"
          plan={list.plan}
          onselect={(plan) => (list.plan = plan)}
        />
      </div>
    </form>
  {:else}
    <button
      type="button"
      class="flex h-full w-full items-center gap-[13px] rounded-[10px] px-3 text-muted pressable hover:text-ink"
      aria-label="Add habit to {tracker.name}"
      onclick={() => list.addHabit(tracker)}
    >
      <span class="grid size-[22px] flex-none place-items-center">
        <Icon node={Plus} />
      </span>
      Add habit
    </button>
  {/if}
</div>
