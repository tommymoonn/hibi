<script lang="ts" generics="T extends string | number">
  interface Option {
    value: T
    label: string
  }

  interface Props {
    label: string
    options: Option[]
    value: T
    onselect: (value: T) => void
    class?: string
  }

  let { label, options, value, onselect, class: className }: Props = $props()

  const selected = $derived(options.findIndex((o) => o.value === value))
</script>

<div
  class={[
    'segmented relative grid flex-none auto-cols-fr grid-flow-col rounded-[11px] bg-cell p-[3px] steady-text',
    className,
  ]}
  role="group"
  aria-label={label}
  style:--count={options.length}
  style:--selected={selected}
>
  {#each options as option (option.value)}
    <button
      type="button"
      class={[
        'finger-room flex h-8 items-center justify-center font-medium pressable',
        option.value === value ? 'text-ink' : 'text-muted hover:text-ink',
      ]}
      aria-pressed={option.value === value}
      onclick={() => onselect(option.value)}
    >
      {option.label}
    </button>
  {/each}
</div>

<style>
  .segmented::before {
    position: absolute;
    inset: 3px auto 3px 3px;
    width: calc((100% - 6px) / var(--count));
    border-radius: 8px;
    background: var(--color-thumb);
    box-shadow: var(--shadow-thumb);
    content: '';
    transform: translateX(calc(var(--selected) * 100%));
    transition: transform 200ms var(--ease-in-out);
  }

  /* Shortcuts are used too often to wait for. */
  :global([data-input='keys']) .segmented::before {
    transition: none;
  }
</style>
