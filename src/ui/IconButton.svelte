<script lang="ts">
  import type { IconNode } from 'lucide'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import Icon from './Icon.svelte'

  interface Props extends Omit<HTMLButtonAttributes, 'disabled'> {
    icon: IconNode
    label: string
    /** A shorter name for the tooltip, when the label is long. */
    tip?: string
    shortcut?: string
    size?: 'md' | 'sm'
    /** Stays focusable, so the keyboard doesn't fall off the page. */
    isDisabled?: boolean
  }

  let {
    icon,
    label,
    tip = label,
    shortcut,
    size = 'md',
    isDisabled = false,
    onclick,
    class: className,
    ...rest
  }: Props = $props()
</script>

<button
  type="button"
  aria-label={label}
  aria-disabled={isDisabled || undefined}
  data-tip={isDisabled ? undefined : tip}
  data-tip-key={isDisabled ? undefined : shortcut}
  {...rest}
  class={[
    'finger-room grid flex-none place-items-center pressable',
    size === 'md'
      ? 'size-9 rounded-[10px]'
      : 'size-[30px] rounded-lg touch:w-10',
    size === 'sm' && 'text-muted hover:text-ink',
    isDisabled
      ? 'cursor-default opacity-28'
      : 'press-icon hover:bg-hover active:bg-active',
    className,
  ]}
  onclick={(event) => {
    if (!isDisabled) onclick?.(event)
  }}
>
  <Icon node={icon} size={size === 'md' ? 18 : 16} />
</button>
