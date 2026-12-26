<script lang="ts">
  import type { IconNode } from 'lucide'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import Icon from './Icon.svelte'

  interface Props extends HTMLButtonAttributes {
    label: string
    icon?: IconNode
    /** `quiet` is a line of text among other text. */
    look?: 'plain' | 'primary' | 'danger' | 'quiet'
  }

  let {
    label,
    icon,
    look = 'plain',
    class: className,
    ...rest
  }: Props = $props()

  const looks = {
    plain:
      'h-10 justify-center rounded-[10px] bg-cell px-4 hover:bg-hover active:bg-active',
    primary:
      'h-10 justify-center rounded-[10px] bg-ink px-5 text-ground enabled:hover:bg-ink/85 enabled:active:bg-ink/75',
    danger:
      'h-10 justify-center rounded-[10px] bg-delete px-4 text-[#fff] hover:bg-delete/88 active:bg-delete/78',
    quiet: 'finger-room h-7 text-muted hover:text-ink',
  }
</script>

<button
  type="button"
  {...rest}
  class={[
    'inline-flex flex-none items-center gap-2 font-medium whitespace-nowrap pressable',
    looks[look],
    className,
  ]}
>
  {#if icon}<Icon node={icon} />{/if}
  {label}
</button>
