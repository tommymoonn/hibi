<!-- The tabs' icons. Each does what its page is for as you arrive on it. -->
<script lang="ts">
  import type { Tab } from '../state/screen.svelte'

  let { tab, isPlaying }: { tab: Tab; isPlaying: boolean } = $props()

  /** What stays, and what's drawn: ticks, bars, lines of writing. */
  const drawings: Record<Tab, { still: string; drawn: string[] }> = {
    list: {
      still: 'M13 5h8M13 12h8M13 19h8',
      drawn: ['M3 7l2 2 4-4', 'M3 17l2 2 4-4'],
    },
    stats: { still: '', drawn: ['M5 21v-6', 'M12 21V3', 'M19 21V9'] },
    notes: {
      still:
        'M2 6h4M2 10h4M2 14h4M2 18h4M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z',
      drawn: ['M9.5 8h5', 'M9.5 12H16', 'M9.5 16H14'],
    },
  }
  const { still, drawn } = $derived(drawings[tab])
</script>

<svg
  class={['block flex-none', { playing: isPlaying }]}
  width="18"
  height="18"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if still}<path d={still} />{/if}
  {#each drawn as d, i (d)}
    <path class="drawn" pathLength="1" {d} style:--i={i} />
  {/each}
</svg>

<style>
  /* Dashed only while it plays: a round cap would show on an empty dash. */
  .playing .drawn {
    stroke-dasharray: 1 2;
    animation: draw 300ms var(--ease-out) calc(60ms + var(--i) * 70ms) backwards;
  }

  @keyframes draw {
    from {
      stroke-dashoffset: 1.1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .playing .drawn {
      animation: none;
    }
  }
</style>
