<script lang="ts">
  import { shortDate } from '../../domain/day'
  import { type DatedRun, runLength, runSpan } from '../../domain/progress'
  import { clock } from '../../state/clock.svelte'

  /** Longest first. */
  let { runs }: { runs: DatedRun[] } = $props()

  const FEW = 4
  const longest = $derived(runs[0] ? runSpan(runs[0]) : 1)

  function dates({ from, to, isCurrent }: DatedRun) {
    const start = shortDate(from, clock.today)
    if (isCurrent) return `Since ${start}`
    return from === to ? start : `${start} to ${shortDate(to, clock.today)}`
  }
</script>

<h3 class="flex h-7 items-center text-[13px] text-muted">Longest runs</h3>
{#each runs.slice(0, FEW) as run (run.from)}
  <div class="mt-2.5 flex justify-between gap-3">
    <span class="font-medium tabular-nums">{runLength(run)}</span>
    <span class="text-[13px] leading-[22px] text-muted">{dates(run)}</span>
  </div>
  <div
    class={['bar', { ended: !run.isCurrent }]}
    style:width="{(runSpan(run) / longest) * 100}%"
  ></div>
{:else}
  <p class="mt-3">No runs yet.</p>
{/each}

<style>
  .bar {
    min-width: 4px;
    height: 6px;
    margin-top: 5px;
    border-radius: 99px;
    background: var(--tint);
  }

  .ended {
    background: color-mix(in oklab, var(--tint) 45%, var(--color-ground));
  }
</style>
