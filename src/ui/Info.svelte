<!-- More about something, for those who look. -->
<script lang="ts">
  import { Info } from 'lucide'
  import Icon from './Icon.svelte'

  let { text }: { text: string } = $props()
</script>

<button
  type="button"
  class="finger-room grid size-7 flex-none cursor-help place-items-center rounded-lg text-muted pressable hover:text-ink"
  aria-label={text}
  data-tip={text}
  data-tip-press
>
  <Icon node={Info} size={15} />
</button>
