<script lang="ts">
  import { X } from 'lucide'
  import IconButton from './IconButton.svelte'

  let { onclick }: { onclick: () => void } = $props()
</script>

<IconButton icon={X} label="Close" shortcut="esc" class="-mr-2" {onclick} />
