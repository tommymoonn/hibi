<script lang="ts">
  import Segmented from '../../ui/Segmented.svelte'
  import { period, periods } from './period.svelte'
</script>

<div class="flex h-10 items-center gap-3 whitespace-nowrap">
  <span class="text-muted max-[360px]:sr-only">Over the last</span>
  <Segmented
    label="Period"
    class="w-[212px] sm:w-[234px]"
    options={periods}
    value={period.days}
    onselect={(days) => (period.days = days)}
  />
</div>
