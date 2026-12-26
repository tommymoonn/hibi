<script lang="ts">
  import { Database, Download, type IconNode, Upload } from 'lucide'
  import { downloadBackup, readBackup } from '../domain/backup'
  import { type Day, shortDate } from '../domain/day'
  import { clock } from '../state/clock.svelte'
  import { journal } from '../state/journal.svelte'
  import { recall, remember } from '../state/preference'
  import { toast } from '../state/toast.svelte'
  import Icon from '../ui/Icon.svelte'
  import Popover from '../ui/Popover.svelte'

  const LAST_KEY = 'hibi:backup'

  let picker: HTMLInputElement
  /** When a backup was last saved from this browser. */
  let last = $state<Day | null>(Number(recall(LAST_KEY)) || null)

  const lastInWords = $derived.by(() => {
    if (last === null) return 'No backup yet'
    const days = clock.today - last
    if (days <= 0) return 'Last backup today'
    if (days === 1) return 'Last backup yesterday'
    return `Last backup ${shortDate(last, clock.today)}, ${days} days ago`
  })

  function save() {
    downloadBackup(journal.toJSON(), new Date())
    last = clock.today
    remember(LAST_KEY, String(last))
  }

  async function restore() {
    const file = picker.files?.[0]
    picker.value = ''
    if (!file) return
    const backup = await readBackup(file).catch(() => null)
    if (!backup) {
      toast.warn('That isn’t a Hibi backup')
      return
    }
    const before = journal.toJSON()
    journal.replace(backup)
    toast.offerUndo('Backup restored', () => journal.replace(before), {
      expires: true,
    })
  }
</script>

{#snippet action(icon: IconNode, label: string, onclick: () => void)}
  <button
    type="button"
    class="flex h-10 w-full items-center gap-3 rounded-[9px] px-3 font-medium pressable hover:bg-active"
    {onclick}
  >
    <span class="text-muted"><Icon node={icon} /></span>
    {label}
  </button>
{/snippet}

<Popover
  label="Backup"
  width={264}
  class="grid size-9 flex-none press-icon place-items-center rounded-[9px] text-muted pressable hover:bg-hover hover:text-ink aria-expanded:bg-hover aria-expanded:text-ink touch:size-11"
>
  {#snippet trigger()}<Icon node={Database} size={18} />{/snippet}
  {#snippet panel(close)}
    <div class="px-3 pt-1.5 pb-3">
      <h2 class="display-serif text-[24px] leading-9">Backup</h2>
      <p class="text-muted">
        Your habits are saved in this browser. Keep a copy to be safe.
      </p>
      <p class="mt-2">{lastInWords}</p>
    </div>
    {@render action(Download, 'Save a backup', () => {
      close()
      save()
    })}
    {@render action(Upload, 'Restore a backup', () => {
      close()
      picker.click()
    })}
  {/snippet}
</Popover>
<input
  bind:this={picker}
  type="file"
  accept="application/json,.json"
  hidden
  onchange={restore}
/>
