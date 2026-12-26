<!-- A note to read. A long one is cut short until asked for. -->
<script lang="ts">
  import { tidyNote } from '../../domain/note'
  import Button from '../../ui/Button.svelte'

  interface Props {
    note: string
    /** Marked wherever it appears. */
    find?: string
    /** Set larger, and cut much later, where reading is the point. */
    isReading?: boolean
  }

  let { note, find = '', isReading = false }: Props = $props()

  let isLong = $state(false)
  let isOpen = $state(false)

  const parts = $derived.by(() => {
    const text = tidyNote(note)
    if (!find) return [text]
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // Every other part is a match.
    return text.split(new RegExp(`(${escaped})`, 'gi'))
  })

  /** Whether its lines aren't enough for it, at any width. */
  function watchLength(text: HTMLElement) {
    const observer = new ResizeObserver(() => {
      if (!isOpen) isLong = text.scrollHeight > text.clientHeight + 1
    })
    observer.observe(text)
    return () => observer.disconnect()
  }
</script>

<div class="min-w-0">
  <p
    class={[
      'text-pretty wrap-anywhere whitespace-pre-line',
      isReading ? 'max-w-[56ch] text-[17px] leading-[1.6]' : 'max-w-[72ch]',
      !isOpen && (isReading ? 'line-clamp-10' : 'line-clamp-5'),
    ]}
    {@attach watchLength}
  >
    {#each parts as part, i (i)}{#if i % 2}<mark>
          {part}
        </mark>{:else}{part}{/if}{/each}
  </p>
  {#if isLong}
    <Button
      look="quiet"
      class="text-sm"
      label={isOpen ? 'Show less' : 'Show more'}
      aria-expanded={isOpen}
      onclick={() => (isOpen = !isOpen)}
    />
  {/if}
</div>

<style>
  mark {
    border-radius: 3px;
    background: light-dark(#f6dc8c, #6b5822);
    color: inherit;
  }
</style>
