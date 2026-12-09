<!-- Tooltips of the panels no bigger than their bar, the toolbar and the recording controls: a click-through
     window over the panel's work area (electron/shell/tip.ts) draws them outside it, the same bubble, glide,
     and morph as in any other window (src/ui/tooltip.ts, relay). -->
<script lang="ts">
  import { invoke, on } from '../../lib/ipc.ts'
  import { relay } from '../../ui/tooltip.ts'

  let {}: { params: URLSearchParams } = $props() // its route has none

  $effect(() => {
    const off = on('tip:op', relay)
    invoke('tip:ready')
    return off
  })
</script>
