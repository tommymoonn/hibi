<!-- Where you are in the app. A page's own controls sit beside its title. -->
<script lang="ts">
  import { Settings } from 'lucide'
  import { screen, type Tab } from '../state/screen.svelte'
  import IconButton from '../ui/IconButton.svelte'
  import ThemeToggle from '../ui/ThemeToggle.svelte'
  import TabIcon from './TabIcon.svelte'

  interface Props {
    tabs: { value: Tab; label: string; shortcut: string }[]
    onselect: (tab: Tab) => void
  }

  let { tabs, onselect }: Props = $props()

  const buttons: Partial<Record<Tab, HTMLElement>> = $state({})
  let width = $state(0)
  let edges = $state({ left: 0, right: 0 })
  let isForward = $state(true)
  /** The tab just arrived on, whose icon plays. */
  let arrived = $state<Tab | null>(null)
  let last = screen.tab

  $effect(() => {
    const { tab } = screen
    const button = buttons[tab]
    if (!button || !width) return
    const left = button.offsetLeft
    if (tab !== last) {
      isForward = left > edges.left
      arrived = tab
      last = tab
    }
    edges = { left, right: width - left - button.offsetWidth }
  })
</script>

<!-- Keeps a scrollbar's place, to stay in line with the page below. -->
<div
  class="flex-none [scrollbar-gutter:stable] overflow-hidden border-b border-line steady-text"
>
  <div
    class="mx-auto flex h-14 max-w-[calc(1360px+2*var(--page-padding))] items-center justify-between px-(--page-padding)"
  >
    <nav
      bind:offsetWidth={width}
      class={['relative flex h-full gap-6 sm:gap-8', { forward: isForward }]}
      aria-label="View"
      style:--left="{edges.left}px"
      style:--right="{edges.right}px"
    >
      {#each tabs as { value, label, shortcut } (value)}
        <button
          bind:this={buttons[value]}
          type="button"
          class={[
            'flex h-full items-center gap-2.5 display-serif text-[21px] pressable focus-visible:-outline-offset-2',
            screen.tab === value ? 'text-ink' : 'text-muted hover:text-ink',
          ]}
          aria-current={screen.tab === value ? 'page' : undefined}
          data-tip={label}
          data-tip-key={shortcut}
          onclick={() => onselect(value)}
        >
          <TabIcon tab={value} isPlaying={arrived === value} />
          {label}
        </button>
      {/each}
    </nav>
    <div class="-mr-2 flex items-center gap-1">
      <ThemeToggle />
      <IconButton
        icon={Settings}
        label="Settings"
        class="text-muted hover:text-ink"
        onclick={() => (screen.hasPreferences = true)}
      />
    </div>
  </div>
</div>

<style>
  /* The end in front sets off first, and the other catches up. */
  nav::after {
    position: absolute;
    right: var(--right);
    bottom: 0;
    left: var(--left);
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: var(--color-ink);
    content: '';
    /* On its own layer, or its rounded ends leave specks behind. */
    will-change: transform;
    pointer-events: none;
    transition:
      left 200ms var(--ease-out),
      right 340ms var(--ease-out);
  }

  .forward::after {
    transition:
      left 340ms var(--ease-out),
      right 200ms var(--ease-out);
  }

  @media (prefers-reduced-motion: reduce) {
    nav::after {
      transition: none;
    }
  }
</style>
