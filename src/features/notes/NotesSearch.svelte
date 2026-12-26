<script lang="ts">
  import { Search, X } from 'lucide'
  import { journal } from '../../state/journal.svelte'
  import { screen } from '../../state/screen.svelte'
  import Icon from '../../ui/Icon.svelte'
  import { filter } from './filter.svelte'
</script>

{#if journal.everyHabit.length}
  <label
    class="flex h-10 w-full items-center gap-2.5 rounded-[10px] pr-1 pl-3 text-muted shadow-[inset_0_0_0_1px_var(--color-edge)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-outline)] lg:w-[280px]"
  >
    <Icon node={Search} />
    <input
      bind:value={filter.query}
      class="h-full min-w-0 flex-1 text-ink max-sm:text-base"
      placeholder="Search notes"
      aria-label="Search notes"
      data-search-notes
      autocomplete="off"
      spellcheck="false"
      oninput={() => screen.scroller?.scrollTo({ top: 0 })}
      onkeydown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        if (filter.query) filter.query = ''
        else event.currentTarget.blur()
      }}
    />
    <button
      type="button"
      class={[
        'grid size-[30px] flex-none place-items-center pressable hover:text-ink',
        !filter.query && 'invisible',
      ]}
      aria-label="Clear search"
      onclick={() => (filter.query = '')}
    >
      <Icon node={X} />
    </button>
  </label>
{/if}
