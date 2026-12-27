<!-- What a dialog asks before anything is deleted. -->
<script lang="ts">
  import Button from './Button.svelte'

  interface Props {
    /** What kind of thing goes, as in “Delete habit”. */
    kind: 'habit' | 'tracker' | 'measure' | 'note'
    /** Its name, if it has one, which `text` carries on from. */
    name?: string
    text: string
    oncancel: () => void
    ondelete: () => void
  }

  let { kind, name, text, oncancel, ondelete }: Props = $props()
</script>

<div class="px-4 py-[18px] sm:px-[22px] sm:py-5">
  <h2 class="display-serif text-[28px] leading-8">Delete {kind}?</h2>
  <p class="mt-1.5 wrap-anywhere text-muted">
    {#if name}<span class="font-medium text-ink">{name}</span>{/if}
    {text}
  </p>
  <div class="mt-5 flex justify-end gap-2.5">
    <Button label="Cancel" data-first-focus onclick={oncancel} />
    <Button look="danger" label="Delete {kind}" onclick={ondelete} />
  </div>
</div>
