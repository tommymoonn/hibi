<!--
  Always at the foot of the window. While the keyboard is in use, it lists the
  keys for where you are. With the mouse it never changes.
-->
<script lang="ts">
  import { input } from '../state/input.svelte'
  import { journal } from '../state/journal.svelte'
  import { screen } from '../state/screen.svelte'
  import { shortcuts } from '../state/shortcuts.svelte'
  import KeyHint from '../ui/KeyHint.svelte'
  import Switch from '../ui/Switch.svelte'
  import { list } from './list/list.svelte'

  const sets = {
    list: [
      [['up', 'down'], 'move'],
      [['alt', 'up', 'down'], 'reorder'],
      [['space'], 'tick'],
      [['n'], 'note'],
      [['e'], 'settings'],
      [['a'], 'add habit'],
      [['t'], 'add tracker'],
      [['m'], 'measures'],
      [['left', 'right'], 'day'],
      [['1', '2', '3'], 'view'],
    ],
    empty: [
      [['a'], 'add habit'],
      [['t'], 'add tracker'],
      [['1', '2', '3'], 'view'],
    ],
    habit: [
      [['enter'], 'add'],
      [['up', 'down'], 'tracker'],
      [['tab'], 'how often'],
      [['esc'], 'close'],
    ],
    tracker: [
      [['enter'], 'add'],
      [['esc'], 'close'],
    ],
    stats: [
      [['up', 'down'], 'habit'],
      [['alt', 'up', 'down'], 'reorder'],
      [['n'], 'note'],
      [['1', '2', '3'], 'view'],
    ],
    notes: [
      [['/'], 'search'],
      [['1', '2', '3'], 'view'],
    ],
  } satisfies Record<string, [string[], string][]>

  /** Only while the switch turns, or every key press would lag behind. */
  let isTurning = $state(false)
  let timer: number | undefined

  function toggle() {
    clearTimeout(timer)
    isTurning = true
    shortcuts.toggle()
    timer = window.setTimeout(() => (isTurning = false), 500)
  }

  const current = $derived.by((): keyof typeof sets => {
    if (screen.tab !== 'list') return screen.tab
    if (input.mode === 'mouse' || !list.adding) {
      return journal.habits.length ? 'list' : 'empty'
    }
    return typeof list.adding === 'string' ? 'tracker' : 'habit'
  })
</script>

<footer
  class="edge-above sticky bottom-0 z-10 -mx-(--page-padding) mt-auto flex items-center justify-between gap-5 bg-pinned px-(--page-padding) pt-2 pb-4 text-[13px] text-muted max-sm:hidden touch:hidden"
  aria-label="Keyboard shortcuts"
>
  <!-- Every set takes its place, so that changing them moves nothing. -->
  <div class="grid">
    {#each Object.entries(sets) as [name, keys] (name)}
      <ul
        class={[
          'col-start-1 row-start-1 flex flex-wrap content-start gap-x-5 gap-y-2',
          { invisible: name !== current, turning: isTurning },
        ]}
      >
        {#each keys as [names, label], i (label)}
          <li style:--i={i}><KeyHint keys={names} {label} /></li>
        {/each}
      </ul>
    {/each}
  </div>
  <Switch label="Shortcuts" isOn={shortcuts.areOn} onclick={toggle} />
</footer>

<style>
  /* The letters go down one after another, and come back up the same way. */
  .turning :global(:is(kbd, .label)) {
    transition:
      transform 160ms var(--ease-out),
      box-shadow 160ms var(--ease-out),
      background-color 160ms ease,
      opacity 160ms ease;
    transition-delay: calc(var(--i) * 28ms);
  }
</style>
