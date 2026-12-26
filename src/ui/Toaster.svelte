<!--
  Sonner's motion, with a look of Hibi's own. Unstyled, as its styles would win
  or lose against these by which of them loads last.
-->
<script lang="ts">
  import { CircleAlert } from 'lucide'
  import { Toaster } from 'svelte-sonner'
  import Icon from './Icon.svelte'
</script>

<!-- Clear of the shortcuts at the foot of the window. -->
<Toaster
  position="bottom-center"
  offset={{ bottom: 60 }}
  mobileOffset={{ bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
  toastOptions={{ unstyled: true, class: 'notice' }}
>
  {#snippet errorIcon()}<Icon node={CircleAlert} stroke={2} />{/snippet}
</Toaster>

<style>
  :global(.notice) {
    display: flex;
    gap: 10px;
    align-items: center;
    /* All alike, as Sonner has them, or a stack of them looks ragged. */
    width: 100%;
    min-height: 44px;
    padding: 6px 16px;
    border-radius: 13px;
    background: var(--color-raised);
    box-shadow: var(--shadow-float);
    color: var(--color-ink);
    font: 500 15px/1.35 var(--font-sans);

    :global {
      &:has([data-button]) {
        padding-right: 6px;
      }

      /* Behind another, only its edge shows. */
      &[data-expanded='false'][data-front='false'] > * {
        opacity: 0;
      }

      [data-icon] {
        color: var(--color-muted);
      }

      [data-content] {
        flex: 1;
        min-width: 0;
      }

      [data-button] {
        flex: none;
        height: 32px;
        margin-left: 6px;
        padding-inline: 12px;
        border-radius: 8px;
        background: var(--color-active);
        font-weight: 600;
        transition: background-color 140ms ease;

        &:hover {
          background: var(--color-hover);
        }
      }
    }
  }
</style>
