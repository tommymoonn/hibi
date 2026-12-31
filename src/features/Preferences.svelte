<!-- How Hibi works for everything, rather than for one habit. -->
<script lang="ts">
  import { CalendarRange, Database, Moon, SunMoon } from 'lucide'
  import { downloadBackup, readBackup } from '../domain/backup'
  import { type Day, shortDate } from '../domain/day'
  import { calendar, choose } from '../state/calendar.svelte'
  import { clock } from '../state/clock.svelte'
  import { journal } from '../state/journal.svelte'
  import { recall, remember } from '../state/preference'
  import { screen } from '../state/screen.svelte'
  import { theme } from '../state/theme.svelte'
  import { toast } from '../state/toast.svelte'
  import Button from '../ui/Button.svelte'
  import CloseButton from '../ui/CloseButton.svelte'
  import Modal from '../ui/Modal.svelte'
  import Segmented from '../ui/Segmented.svelte'
  import Select from '../ui/Select.svelte'
  import SettingsRow from '../ui/SettingsRow.svelte'

  const WIDTH = 'w-[min(238px,45vw)]'
  const SELECT = `h-10 rounded-[10px] bg-cell ${WIDTH}`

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

  const hours = [0, 1, 2, 3, 4, 5, 6].map((value) => ({
    value,
    label: value ? `${value}am` : 'Midnight',
  }))
  const days = [
    { value: 0, label: 'Monday' },
    { value: 6, label: 'Sunday' },
  ]
  const themes = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ] as const

  const close = () => (screen.hasPreferences = false)

  async function restore() {
    const file = picker.files?.[0]
    if (!file) return
    picker.value = ''
    const backup = await readBackup(file).catch(() => null)
    close()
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

<Modal
  content={screen.hasPreferences || null}
  label={() => 'Settings'}
  onclose={close}
>
  <div class="flex flex-col gap-4 px-4 py-[18px] sm:px-[22px] sm:py-5">
    <div class="flex items-start justify-between gap-3">
      <h2 class="display-serif text-[30px] leading-[38px] sm:text-[34px]">
        Settings
      </h2>
      <CloseButton onclick={close} />
    </div>
    <SettingsRow icon={SunMoon} label="Theme">
      <Segmented
        class={WIDTH}
        label="Theme"
        options={[...themes]}
        value={theme.choice ?? 'system'}
        onselect={(choice) => theme.choose(choice === 'system' ? null : choice)}
      />
    </SettingsRow>
    <SettingsRow
      icon={Moon}
      label="Day ends at"
      info="Until then, a late night still counts as the day before."
    >
      <Select
        class={SELECT}
        label="Day ends at"
        options={hours}
        value={calendar.dayEndsAt}
        onselect={(dayEndsAt) => choose({ dayEndsAt })}
      />
    </SettingsRow>
    <SettingsRow icon={CalendarRange} label="Week starts on">
      <Segmented
        class={WIDTH}
        label="Week starts on"
        options={days}
        value={calendar.weekStart}
        onselect={(weekStart) => choose({ weekStart })}
      />
    </SettingsRow>
    <SettingsRow
      icon={Database}
      label="Backup"
      info="Everything is saved in this browser. Keep a copy to be safe."
    >
      <div class={['grid grid-cols-2 gap-2', WIDTH]}>
        <Button
          class="px-0!"
          label="Save"
          onclick={() => {
            close()
            save()
          }}
        />
        <Button class="px-0!" label="Restore" onclick={() => picker.click()} />
      </div>
    </SettingsRow>
    <div class="mt-1 flex items-center justify-between gap-3">
      <p class="text-[13px] text-muted">{lastInWords}</p>
      <Button look="primary" label="Done" onclick={close} />
    </div>
    <input
      bind:this={picker}
      type="file"
      accept="application/json,.json"
      hidden
      onchange={restore}
    />
  </div>
</Modal>
