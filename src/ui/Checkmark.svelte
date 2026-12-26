<script lang="ts">
  let { drawn }: { drawn: boolean } = $props()
</script>

<svg
  class={['block flex-none', { drawn }]}
  width="14"
  height="14"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="3.2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" />
</svg>

<style>
  path {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    transition: stroke-dashoffset 90ms ease;
  }

  .drawn path {
    stroke-dashoffset: 0;
    transition: stroke-dashoffset 220ms var(--ease-out) 50ms;
  }
</style>
