<!-- A sun that turns into a moon: the theme you are in. -->
<script lang="ts">
  import { theme } from '../state/theme.svelte'

  const id = $props.id()
  const isDark = $derived(theme.current === 'dark')
  const label = $derived(isDark ? 'Light theme' : 'Dark theme')
  /** Squares off the moon's horns where Lucide rounds them. */
  const TRIM = 'M-3.23 -12.77L36.77 27.23L56.77 7.23L16.77 -32.77Z'
</script>

<button
  type="button"
  class="grid size-9 flex-none press-icon place-items-center rounded-[9px] text-muted pressable hover:bg-hover hover:text-ink touch:size-11"
  aria-label={label}
  data-tip={label}
  onclick={() => theme.toggle()}
>
  <svg
    class={{ night: isDark }}
    data-turning
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <mask
      id="{id}-out"
      maskUnits="userSpaceOnUse"
      x="-12"
      y="-12"
      width="48"
      height="48"
    >
      <path d="M-12-12h48v48h-48z" fill="#fff" stroke="none" />
      <circle class="bite" cx="17" cy="7" r="5.6" fill="#000" stroke="none" />
      <path class="bite" d={TRIM} fill="#000" stroke="none" />
    </mask>
    <mask
      id="{id}-in"
      maskUnits="userSpaceOnUse"
      x="-12"
      y="-12"
      width="48"
      height="48"
    >
      <circle class="hole" cx="12" cy="12" r="4.4" fill="#fff" stroke="none" />
      <path class="bite" d={TRIM} fill="#000" stroke="none" />
    </mask>
    <g class="turn">
      <path
        class="rays"
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
      />
      <g mask="url(#{id}-out)"><circle class="disc" cx="12" cy="12" r="4" /></g>
      <g mask="url(#{id}-in)"><circle class="bite" cx="17" cy="7" r="6" /></g>
    </g>
  </svg>
</button>

<style>
  /*
   * One number, from 0 for the sun to 1 for the moon, sets every part. Pressing
   * again turns it round from wherever it is, so no pose can fall out of step.
   */
  @property --night {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }

  svg {
    --night: 0;

    display: block;
    overflow: visible;
    /* A damped spring, damping 0.7: about 4 degrees past, then home. */
    transition: --night 500ms
      linear(
        0,
        0.061,
        0.2,
        0.371,
        0.541,
        0.692,
        0.815,
        0.907,
        0.972,
        1.013,
        1.036,
        1.045,
        1.045,
        1.041,
        1.033,
        1.025,
        1.018,
        1.011,
        1.006,
        1.003,
        1,
        0.999,
        0.998,
        0.998,
        1
      );
  }

  .night {
    --night: 1;
  }

  svg :is(g, circle, path) {
    transform-box: view-box;
    transform-origin: 12px 12px;
  }

  /* A sun looks the same after a quarter turn, so the whole mark can turn. */
  .turn {
    transform: rotate(calc((var(--night) - 1) * 90deg));
  }

  .disc {
    r: calc(4px + var(--night) * 5px);
  }

  .hole {
    r: calc(4.4px + var(--night) * 5px);
  }

  .bite {
    transform: translate(
      calc((1 - var(--night)) * 7px),
      calc((var(--night) - 1) * 7px)
    );
  }

  .rays {
    opacity: calc(1 - var(--night) * 2.5);
    transform: scale(calc(1 - var(--night) * 0.5));
  }

  /* The keyboard doesn't wait, and stillness is a preference. */
  :global([data-input='keys']) svg {
    transition: none;
  }

  @media (prefers-reduced-motion: reduce) {
    svg {
      transition: none;
    }
  }
</style>
