<!-- The day's numbers, apart from what gets ticked. -->
<script lang="ts">
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import AddMeasure from './AddMeasure.svelte'
  import MeasureCell from './MeasureCell.svelte'
  import { reorder } from './reorder.svelte'
  import Slot from './Slot.svelte'

  /** As many as the trackers above have, to stay in line with them. */
  let { columns }: { columns: number } = $props()

  /** Still there on the days before they went. */
  const retired = $derived(
    journal.retiredMeasures.filter((m) => screen.day < m.retiredOn!),
  )
</script>

<section
  class="mt-10 border-t border-line pt-3.5"
  aria-label="Measures"
  data-glide="measures"
>
  <h2 class="mb-3 display-serif text-[25px] leading-[30px]">Measures</h2>
  <div
    class="grid grid-cols-2 items-start gap-x-9 gap-y-6 max-sm:gap-x-6 lg:grid-cols-[repeat(var(--columns),minmax(0,1fr))]"
    style:--columns={columns}
  >
    {#each reorder.measures as measure (measure)}
      {#if measure}
        <MeasureCell {measure} />
      {:else if reorder.measure}
        <Slot height={reorder.measure.height} lands={reorder.measure.item.id} />
      {/if}
    {/each}
    {#each retired as measure (measure)}
      <MeasureCell {measure} />
    {/each}
    <AddMeasure />
  </div>
</section>
