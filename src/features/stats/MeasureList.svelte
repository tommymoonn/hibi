<!-- Measures, under the habits and listed the same way. -->
<script lang="ts">
  import { ChevronRight, LayoutList, Ruler } from 'lucide'
  import { shortDate } from '../../domain/day'
  import {
    goalInWords,
    inFigures,
    latest,
    withUnit,
  } from '../../domain/measure'
  import { clock } from '../../state/clock.svelte'
  import { journal } from '../../state/journal.svelte'
  import Icon from '../../ui/Icon.svelte'
  import Grip from '../list/Grip.svelte'
  import { reorder } from '../list/reorder.svelte'
  import Slot from '../list/Slot.svelte'
  import NavRow from '../NavRow.svelte'
  import { stats } from './stats.svelte'
</script>

{#if journal.everyMeasure.length}
  <div class="mt-9" data-glide="measure-list">
    <NavRow
      class="font-medium max-lg:hidden"
      isChosen={stats.current === 'measures'}
      onclick={() => stats.show('measures')}
    >
      <span class="grid size-5 flex-none place-items-center">
        <Icon node={LayoutList} />
      </span>
      All measures
    </NavRow>
    <p class="px-3 text-right text-[13px] text-muted lg:hidden">Latest</p>
    <div class="habit-group">
      {#each reorder.measures as measure (measure)}
        {#if measure}
          {const last = $derived(latest(measure, clock.today))}
          <NavRow
            class="relative max-lg:py-2 max-lg:text-ink"
            isChosen={stats.measure === measure}
            data-glide={measure.id}
            data-measure
            hidden={reorder.measure?.item === measure}
            {@attach reorder.liftMeasure(measure)}
            onclick={() => stats.show(measure)}
          >
            <Grip top={12} />
            <span class="grid size-5 flex-none place-items-center">
              <Icon node={Ruler} size={18} />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block truncate font-medium" data-tip-clipped>
                {measure.name}
              </span>
              <span class="block text-[13px] text-muted lg:hidden">
                Goal {goalInWords(measure) || 'not set'}
              </span>
            </span>
            <span class="flex-none tabular-nums">
              {last ? withUnit(inFigures(last[1]), measure) : ''}
            </span>
            <span class="text-muted lg:hidden">
              <Icon node={ChevronRight} />
            </span>
          </NavRow>
        {:else if reorder.measure}
          <Slot
            height={reorder.measure.height}
            lands={reorder.measure.item.id}
          />
        {/if}
      {/each}
    </div>
    {#if journal.retiredMeasures.length}
      <div class="habit-group" data-glide="retired-measures">
        <p class="flex h-8 items-center text-[13px] text-muted lg:px-3">
          Retired
        </p>
        {#each journal.retiredMeasures as measure (measure)}
          <NavRow
            class="max-lg:py-2 max-lg:text-ink"
            isChosen={stats.measure === measure}
            data-glide={measure.id}
            onclick={() => stats.show(measure)}
          >
            <span class="grid size-5 flex-none place-items-center">
              <Icon node={Ruler} size={18} />
            </span>
            <span class="min-w-0 flex-1 truncate font-medium" data-tip-clipped>
              {measure.name}
            </span>
            <span class="flex-none tabular-nums">
              {shortDate(measure.retiredOn!, clock.today)}
            </span>
            <span class="text-muted lg:hidden">
              <Icon node={ChevronRight} />
            </span>
          </NavRow>
        {/each}
      </div>
    {/if}
  </div>
{/if}
