<!-- A number to type. A plus in front adds to what's there. -->
<script lang="ts">
  import { inFigures, readAmount } from '../../domain/measure'

  interface Props {
    label: string
    amount: number | null
    onset: (amount: number | null) => void
    /** Where Enter goes. Out of the field without it. */
    onenter?: (field: HTMLInputElement) => void
    class?: string
  }

  let { label, amount, onset, onenter, class: className }: Props = $props()

  const saved = $derived(amount === null ? '' : inFigures(amount))
  let text = $derived(saved)

  function save() {
    // What can't be read as a number goes back to what was there.
    const next = readAmount(text, amount)
    if (text !== saved && next !== undefined) onset(next)
    text = saved
  }
</script>

<!-- Closing the page never leaves the field, and would lose what's in it. -->
<svelte:document onvisibilitychangecapture={save} />

<input
  bind:value={text}
  class={['w-full min-w-0 tabular-nums', className]}
  aria-label={label}
  inputmode="decimal"
  enterkeyhint="done"
  autocomplete="off"
  maxlength="12"
  onfocus={(event) => event.currentTarget.select()}
  onblur={save}
  onkeydown={(event) => {
    const { key, currentTarget: field } = event
    if (key !== 'Escape' && key !== 'Enter') return
    event.preventDefault()
    if (key === 'Escape') text = saved
    if (key === 'Enter' && onenter) onenter(field)
    else field.blur()
  }}
/>
