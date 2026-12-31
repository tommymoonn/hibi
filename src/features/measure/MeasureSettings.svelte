<script lang="ts">
  import { Archive, ArchiveRestore, Ruler, Target, Trash2 } from 'lucide'
  import type { Measure } from '../../domain/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import CloseButton from '../../ui/CloseButton.svelte'
  import NameField from '../../ui/NameField.svelte'
  import SettingsRow from '../../ui/SettingsRow.svelte'
  import { bringBack, retire } from '../remove'
  import GoalNumbers from './GoalNumbers.svelte'
  import GoalSelect from './GoalSelect.svelte'
  import UnitField from './UnitField.svelte'

  interface Props {
    measure: Measure
    onclose: () => void
  }

  let { measure, onclose }: Props = $props()

  const WIDTH = 'w-[min(238px,45vw)]'
</script>

<div class="flex flex-col gap-4 px-4 py-[18px] sm:px-[22px] sm:py-5">
  <div class="flex items-start gap-3">
    <NameField
      label="Name"
      class="text-[30px] leading-[38px] sm:text-[34px]"
      maxlength={40}
      value={measure.name}
      onrename={(name) => (measure.name = name)}
      onenter={onclose}
    />
    <CloseButton onclick={onclose} />
  </div>

  <SettingsRow icon={Ruler} label="Unit">
    <UnitField {measure} class={WIDTH} />
  </SettingsRow>
  <SettingsRow icon={Target} label="Goal">
    <GoalSelect {measure} class={WIDTH} />
  </SettingsRow>
  <!-- Keeps its line without a goal, or the dialog would jump. -->
  <div class="-mt-2 flex h-10 justify-end"><GoalNumbers {measure} /></div>

  <div class="mt-1 flex items-center gap-2.5">
    <Button
      icon={measure.isRetired ? ArchiveRestore : Archive}
      class="max-sm:px-3"
      label={measure.isRetired ? 'Bring back' : 'Retire'}
      onclick={() => (measure.isRetired ? bringBack : retire)(measure)}
    />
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
