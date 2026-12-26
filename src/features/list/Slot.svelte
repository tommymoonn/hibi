<!-- Where what's being carried would land. Its outline may reach past its place. -->
<script lang="ts">
  interface Props {
    height: number
    /** The name of what lands here. */
    lands: string
    class?: string
    outline?: string
  }

  let { height, lands, class: className, outline }: Props = $props()
</script>

<div
  class={className}
  style:height="{height}px"
  data-slot={lands}
  aria-hidden="true"
>
  <div
    class={[
      'h-full rounded-[10px] border-[1.5px] border-dashed border-outline bg-surface/60',
      outline,
    ]}
  ></div>
</div>
