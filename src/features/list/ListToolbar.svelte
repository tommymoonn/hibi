<script lang="ts">
  import { ChevronLeft, ChevronRight, Plus } from 'lucide'
  import { screen } from '../../state/screen.svelte'
  import Button from '../../ui/Button.svelte'
  import IconButton from '../../ui/IconButton.svelte'
  import DayPicker from './DayPicker.svelte'
  import { list } from './list.svelte'
</script>

<!-- A line of its own on a small window, or a longer title would push it there. -->
<div
  class="flex h-10 items-center gap-4 max-lg:w-full max-lg:justify-between max-lg:gap-2"
>
  <div class="flex items-center max-lg:-ml-2.5">
    <IconButton
      icon={ChevronLeft}
      label="Day before"
      shortcut="left"
      onclick={() => screen.showDay(screen.daysBack + 1)}
    />
    <DayPicker />
    <IconButton
      icon={ChevronRight}
      label="Day after"
      shortcut="right"
      isDisabled={screen.isToday}
      onclick={() => screen.showDay(screen.daysBack - 1)}
    />
  </div>
  <span class="max-sm:hidden">
    <Button icon={Plus} label="Add tracker" onclick={() => list.addTracker()} />
  </span>
  <span class="sm:hidden">
    <IconButton
      icon={Plus}
      label="Add tracker"
      onclick={() => list.addTracker()}
    />
  </span>
</div>
