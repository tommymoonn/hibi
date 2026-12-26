<!-- A new tracker's column, for as long as it's being named. -->
<script lang="ts">
  import { Plus } from 'lucide'
  import { guessIcon } from '../../domain/icons'
  import { keyName } from '../../state/input.svelte'
  import Icon from '../../ui/Icon.svelte'
  import { leaving } from './leaving'
  import { list } from './list.svelte'

  const name = $derived(list.name.trim())
  const icon = $derived(name ? guessIcon(name).node : Plus)

  const focus = (input: HTMLInputElement) =>
    input.focus({ preventScroll: true })
</script>

<div
  class="relative flex h-[62px] items-center border-t border-line"
  data-glide
>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <form
    class="flex min-w-0 flex-1 items-center gap-[11px]"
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
    <span class="grid size-5 flex-none place-items-center text-muted">
      <Icon node={icon} size={18} />
    </span>
    <input
      bind:value={list.name}
      class="h-9 w-full min-w-0 flex-1 border-b-[1.5px] border-outline display-serif text-[25px]"
      placeholder="Health"
      aria-label="New tracker"
      aria-invalid={list.isTaken || undefined}
      aria-describedby="new-tracker-problem"
      autocomplete="off"
      spellcheck="false"
      enterkeyhint="next"
      maxlength="28"
      {@attach focus}
    />
    <button
      class="h-9 flex-none rounded-[10px] bg-ink px-4 font-medium text-ground pressable hover:bg-ink/85 active:bg-ink/75"
    >
      Add
    </button>
    <p
      id="new-tracker-problem"
      class="absolute inset-x-0 top-full truncate text-[13px] text-danger"
      role="alert"
    >
      {list.isTaken ? `You already have a tracker called ${name}` : ''}
    </p>
  </form>
</div>
