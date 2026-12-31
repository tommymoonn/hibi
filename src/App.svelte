<script lang="ts">
  import { untrack } from 'svelte'
  import AppBar from './features/AppBar.svelte'
  import ListToolbar from './features/list/ListToolbar.svelte'
  import { list } from './features/list/list.svelte'
  import ListView from './features/list/ListView.svelte'
  import NoteEditor from './features/notes/NoteEditor.svelte'
  import NotesSearch from './features/notes/NotesSearch.svelte'
  import NotesView from './features/notes/NotesView.svelte'
  import PageTitle from './features/PageTitle.svelte'
  import Preferences from './features/Preferences.svelte'
  import Settings from './features/Settings.svelte'
  import Shortcuts from './features/Shortcuts.svelte'
  import StatsToolbar from './features/stats/StatsToolbar.svelte'
  import StatsView from './features/stats/StatsView.svelte'
  import { clock } from './state/clock.svelte'
  import { hasModifier, input, isTyping, keyName } from './state/input.svelte'
  import { journal, syncJournal } from './state/journal.svelte'
  import { screen, type Tab } from './state/screen.svelte'
  import { shortcuts } from './state/shortcuts.svelte'
  import { theme } from './state/theme.svelte'
  import { toast } from './state/toast.svelte'
  import Modal from './ui/Modal.svelte'
  import Toaster from './ui/Toaster.svelte'
  import Tooltip from './ui/Tooltip.svelte'

  const tabs: { value: Tab; label: string; shortcut: string }[] = [
    { value: 'list', label: 'List', shortcut: '1' },
    { value: 'stats', label: 'Stats', shortcut: '2' },
    { value: 'notes', label: 'Notes', shortcut: '3' },
  ]

  $effect(() => clock.start())
  $effect(() => input.start())
  $effect(() => screen.scroller?.focus({ preventScroll: true }))
  theme.paintBrowser()
  syncJournal()

  // Nothing to look at yet, so start with something to do. On a phone that
  // would throw a keyboard over the page.
  if (!journal.habits.length && matchMedia('(hover: hover)').matches) {
    $effect(() => untrack(() => list.addHabit()))
  }

  function showTab(tab: Tab) {
    // Keeps a half-typed habit, as clicking anywhere else does.
    list.leave()
    screen.showTab(tab)
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.repeat || isTyping(event)) return
    if (screen.hasPreferences) return
    const key = keyName(event)
    if (key === 'z' && (event.ctrlKey || event.metaKey) && toast.canUndo) {
      event.preventDefault()
      toast.undo()
    }
    if (hasModifier(event) || screen.dialog || screen.note) return
    if (key === 'esc') input.useMouse()
    const tab = tabs.find(({ shortcut }) => shortcut === key)
    if (tab && shortcuts.allows(key)) {
      event.preventDefault()
      input.useKeys()
      showTab(tab.value)
    }
  }
</script>

<svelte:window {onkeydown} />

<div class="flex h-dvh flex-col">
  <AppBar {tabs} onselect={showTab} />
  <div
    bind:this={screen.scroller}
    class="min-h-0 flex-1 [scrollbar-gutter:stable] overflow-x-clip overflow-y-auto overscroll-contain"
    tabindex="-1"
    data-scroller
  >
    <div
      class="relative mx-auto flex min-h-full max-w-[calc(1360px+2*var(--page-padding))] flex-col px-(--page-padding) steady-text"
    >
      <!-- The same places on every page: its name, then what acts on it. -->
      <header
        class="z-10 -mx-(--page-padding) flex flex-wrap items-center justify-between gap-x-8 gap-y-3 bg-pinned px-(--page-padding) pt-7 pb-5 lg:edge-below lg:sticky lg:top-0 lg:pb-2"
      >
        <div class="flex h-14 items-center"><PageTitle /></div>
        {#if screen.tab === 'list'}
          <ListToolbar />
        {:else if screen.tab === 'stats'}
          <StatsToolbar />
        {:else}
          <NotesSearch />
        {/if}
      </header>

      {#if screen.tab === 'list'}
        <ListView />
      {:else if screen.tab === 'stats'}
        <StatsView />
      {:else}
        <NotesView />
      {/if}
      <Shortcuts />
    </div>
  </div>
</div>

<Settings />
<Preferences />

<Modal
  content={screen.note}
  label={(note) => `Note about ${note.habit.name}`}
  onclose={() => screen.closeNote()}
  look="page"
>
  {#snippet children(note)}<NoteEditor {note} />{/snippet}
</Modal>

<Toaster />
<Tooltip />
