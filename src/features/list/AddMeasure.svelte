<!-- After the last blank. As with habits, it turns into the field in place. -->
<script lang="ts">
  import { Plus } from 'lucide'
  import { keyName } from '../../state/input.svelte'
  import Icon from '../../ui/Icon.svelte'
  import { leaving } from './leaving'
  import { list } from './list.svelte'

  let unit = $state<HTMLInputElement>()

  const focus = (input: HTMLInputElement) =>
    input.focus({ preventScroll: true })
</script>

<div class="relative -mx-3 h-[42px] min-w-0" data-glide="add-measure">
  {#if list.adding === 'measure'}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <form
      class="flex h-full items-center rounded-[10px] bg-surface px-3 shadow-[inset_0_0_0_1.5px_var(--color-edge)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-outline)]"
      data-adding
      onsubmit={(event) => {
        event.preventDefault()
        list.submit()
      }}
      onkeydown={(event) => {
        if (keyName(event) !== 'esc') return
        event.preventDefault()
        list.close()
      }}
      {@attach leaving(() => list.leave())}
    >
      <input
        bind:value={list.name}
        class="h-full w-full min-w-0 text-[17px] font-medium"
        placeholder="Weight"
        aria-label="New measure"
        autocomplete="off"
        spellcheck="false"
        enterkeyhint="next"
        maxlength="40"
        onkeydown={(event) => {
          // A number says little without its unit.
          if (event.key !== 'Enter' || !list.name.trim() || list.unit) return
          event.preventDefault()
          unit?.focus({ preventScroll: true })
        }}
        {@attach focus}
      />
      <div
        class="floating absolute inset-x-0 top-[calc(100%+6px)] z-20 flex h-[52px] items-center gap-1 p-1.5"
      >
        <input
          bind:this={unit}
          bind:value={list.unit}
          class="h-full w-full min-w-0 px-2.5 font-medium"
          placeholder="Unit, like kg"
          aria-label="Unit"
          autocomplete="off"
          spellcheck="false"
          enterkeyhint="done"
          maxlength="8"
        />
        <button
          class="h-full rounded-[9px] bg-ink px-4 font-medium text-ground pressable hover:bg-ink/85 active:bg-ink/75"
        >
          Add
        </button>
      </div>
    </form>
  {:else}
    <button
      type="button"
      class="flex h-full w-full items-center gap-[13px] rounded-[10px] px-3 text-muted pressable hover:text-ink"
      onclick={() => list.addMeasure()}
    >
      <span class="grid size-[22px] flex-none place-items-center">
        <Icon node={Plus} />
      </span>
      Add measure
    </button>
  {/if}
</div>
