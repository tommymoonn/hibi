<script lang="ts">
  import {
    Archive,
    ArchiveRestore,
    Layers,
    PenLine,
    Repeat,
    Trash2,
  } from 'lucide'
  import type { Plan } from '../../domain/cadence'
  import type { Habit } from '../../domain/journal.svelte'
  import { clock } from '../../state/clock.svelte'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import CloseButton from '../../ui/CloseButton.svelte'
  import NameField from '../../ui/NameField.svelte'
  import SettingsRow from '../../ui/SettingsRow.svelte'
  import Switch from '../../ui/Switch.svelte'
  import { bringBack, retire } from '../remove'
  import PlanSelect, { PLAN_INFO } from './PlanSelect.svelte'
  import TrackerSelect from './TrackerSelect.svelte'
  import WeekdayPicks from './WeekdayPicks.svelte'

  interface Props {
    habit: Habit
    onclose: () => void
  }

  let { habit, onclose }: Props = $props()

  const setPlan = (plan: Plan) => habit.setPlan(plan, clock.today)

  const WIDTH = 'w-[min(238px,45vw)]'
</script>

<div class="flex flex-col gap-4 px-4 py-[18px] sm:px-[22px] sm:py-5">
  <div class="flex items-start gap-3">
    <NameField
      label="Name"
      class="text-[30px] leading-[38px] sm:text-[34px]"
      maxlength={60}
      value={habit.name}
      onrename={(name) => (habit.name = name)}
      onenter={onclose}
    />
    <CloseButton onclick={onclose} />
  </div>

  {#if !habit.isRetired}
    <SettingsRow icon={Repeat} label="How often" info={PLAN_INFO}>
      <PlanSelect
        class="h-10 rounded-[10px] bg-cell {WIDTH}"
        plan={habit.plan}
        onselect={setPlan}
      />
    </SettingsRow>
    <WeekdayPicks class="-mt-1.5" plan={habit.plan} onselect={setPlan} />
    <SettingsRow icon={Layers} label="Tracker">
      <TrackerSelect {habit} class={WIDTH} />
    </SettingsRow>
    <SettingsRow
      icon={PenLine}
      label="Write when ticked"
      info="Ticking it opens its note for that day."
    >
      <Switch
        label="Write when ticked"
        isBare
        isOn={habit.opensNote}
        onclick={() => (habit.opensNote = !habit.opensNote)}
      />
    </SettingsRow>
  {/if}

  <div class="mt-1 flex items-center gap-2.5">
    {#if habit.isRetired}
      <Button
        icon={ArchiveRestore}
        class="max-sm:px-3"
        label="Bring back"
        onclick={() => bringBack(habit)}
      />
    {:else}
      <Button
        icon={Archive}
        class="max-sm:px-3"
        label="Retire"
        onclick={() => retire(habit)}
      />
    {/if}
    <Button
      icon={Trash2}
      class="max-sm:px-3"
      label="Delete"
      onclick={() => screen.askToDelete()}
    />
    <Button
      look="primary"
      class="ml-auto max-sm:px-3"
      label="Done"
      onclick={onclose}
    />
  </div>
</div>
