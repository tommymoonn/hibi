<script lang="ts" generics="T">
  import { tick, untrack, type Snippet } from 'svelte'
  import { resize } from '../motion'
  import { input } from '../state/input.svelte'
  import { toast } from '../state/toast.svelte'

  interface Props {
    /** What the dialog shows. Null closes it. */
    content: T | null
    label: (content: T) => string
    onclose: () => void
    /**
     * A page has room to write, which a stray click outside doesn't end. An
     * alert is a question, which settings can turn into and back.
     */
    look?: 'settings' | 'page' | 'alert'
    children: Snippet<[T]>
  }

  let { content, label, onclose, look = 'settings', children }: Props = $props()

  let element: HTMLDialogElement
  /** Kept while closing, so that the dialog leaves with its content. */
  let shown = $state.raw<T | null>(null)
  let pressedOutside = false
  /** Its height, and what had focus, before turning into something else. */
  let height = 0
  let asker: HTMLElement | null = null

  $effect(() => {
    if (!content) return
    // Open first: what goes inside may need to measure itself.
    element.showModal()
    shown = content
    // Its button would be out of reach, under the dialog.
    untrack(() => toast.hide())
    void tick().then(start)
    return () => element.close()
  })

  /**
   * The keyboard starts somewhere useful. After a click, nothing asks to be
   * typed, but a question always starts on the way out of it.
   */
  function start() {
    if (input.mode !== 'keys' && look !== 'alert') return
    const first = [
      ...element.querySelectorAll<HTMLElement>('[data-first-focus]'),
    ]
    first
      .find((field) => field.checkVisibility())
      ?.focus({ preventScroll: true })
  }

  $effect.pre(() => {
    const isAsking = look === 'alert'
    height = element?.open ? element.offsetHeight : 0
    if (isAsking) asker = document.activeElement as HTMLElement
  })
  $effect(() => {
    const isAsking = look === 'alert'
    if (!height) return
    if (isAsking) untrack(start)
    else if (untrack(() => input.mode) === 'keys') {
      asker?.focus({ preventScroll: true })
    }
    resize(element, height)
  })
</script>

<dialog
  bind:this={element}
  class={look}
  role={look === 'alert' ? 'alertdialog' : undefined}
  tabindex="-1"
  aria-label={shown ? label(shown) : undefined}
  oncancel={(event) => {
    event.preventDefault()
    onclose()
  }}
  onclose={() => {
    // The browser may close it without asking first.
    if (content && !element.open) onclose()
  }}
  onpointerdown={(event) => (pressedOutside = event.target === element)}
  onmousedown={(event) => {
    // Beside a page, a click leaves the cursor where it was.
    if (look === 'page' && event.target === element) event.preventDefault()
  }}
  onclick={(event) => {
    // A selection dragged out of a field also ends out here.
    if (look !== 'page' && pressedOutside && event.target === element) onclose()
  }}
>
  {#key shown}
    {#if shown}{@render children(shown)}{/if}
  {/key}
</dialog>

<style>
  dialog {
    width: min(456px, calc(100vw - 24px));
    max-width: none;
    max-height: none;
    margin: auto;
    overflow: visible;
    border-radius: 20px;
    background: var(--color-surface);
    box-shadow: var(--shadow-float);
    color: var(--color-ink);
    opacity: 0;
    /* Only opacity. Scaled or slid, each line of text hops into place alone. */
    transition:
      opacity 140ms var(--ease-out),
      overlay 140ms allow-discrete,
      display 140ms allow-discrete;

    /* Too short a window for menus to open past the edge: scroll instead. */
    @media (height < 540px) {
      max-height: calc(100dvh - 24px);
      overflow-y: auto;
    }

    &.page {
      width: min(760px, calc(100vw - 24px));
    }

    &[open] {
      opacity: 1;
      transition-duration: 200ms;

      @starting-style {
        opacity: 0;
      }
    }

    &::backdrop {
      background: var(--color-backdrop);
      opacity: 0;
      transition:
        opacity 140ms ease,
        overlay 140ms allow-discrete,
        display 140ms allow-discrete;
    }

    &[open]::backdrop {
      opacity: 1;
      transition-duration: 200ms;

      @starting-style {
        opacity: 0;
      }
    }
  }

  /* Shortcuts are used too often to wait for. */
  :global([data-input='keys']) dialog,
  :global([data-input='keys']) dialog::backdrop {
    transition: none;
  }
</style>
