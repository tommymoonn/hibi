<!-- A title that is also its name field. It wraps, as a title would. -->
<script lang="ts">
  import { untrack } from 'svelte'

  interface Props {
    label: string
    value: string
    maxlength: number
    class: string
    /** Says what's wrong with a name, if anything is. */
    check?: (name: string) => string | null
    onrename: (name: string) => void
    onenter?: () => void
  }

  let {
    label,
    value,
    maxlength,
    class: className,
    check,
    onrename,
    onenter,
  }: Props = $props()

  const id = $props.id()
  let text = $state(untrack(() => value))
  const problem = $derived(text.trim() ? check?.(text.trim()) : null)

  function save() {
    const name = text.trim()
    if (name && !problem) onrename(name)
    else text = value
  }
</script>

<!-- The same words underneath give the field its height. -->
<h2
  class={[
    'relative grid min-w-0 flex-1 display-serif wrap-anywhere whitespace-pre-wrap',
    className,
  ]}
>
  <span class="invisible col-start-1 row-start-1" aria-hidden="true">
    {text || ' '}
  </span>
  <textarea
    bind:value={() => text, (next) => (text = next.replace(/\s*\n\s*/g, ' '))}
    data-first-focus
    class="col-start-1 row-start-1 resize-none overflow-hidden wrap-anywhere decoration-edge decoration-[1.5px] underline-offset-[6px] hover:underline focus:underline focus:decoration-outline"
    {maxlength}
    rows="1"
    autocomplete="off"
    spellcheck="false"
    enterkeyhint="done"
    aria-label={label}
    aria-invalid={problem ? 'true' : undefined}
    aria-describedby={problem ? `${id}-problem` : undefined}
    onchange={save}
    onkeydown={(event) => {
      if (event.key !== 'Enter') return
      event.preventDefault()
      if (problem) return
      save()
      if (onenter) onenter()
      else event.currentTarget.blur()
    }}></textarea>
  <!-- Over the gap below, which is there anyway. -->
  <span
    id="{id}-problem"
    class="pointer-events-none absolute top-full left-0 font-sans text-[13px] leading-4 tracking-normal whitespace-nowrap text-danger"
    role="alert"
  >
    {problem ?? ''}
  </span>
</h2>
