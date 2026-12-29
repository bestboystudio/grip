<!-- Output aspect ratio, in the preview toolbar like a camera's frame setting: presets plus a custom W:H. A shape
     picked here fills a square or tall output, so it takes the video out of Crop's Fit; while in Fit, the menu says so
     with an entry of its own, and the same shape is there to pick. -->
<script lang="ts">
  import { doc, edit } from '../../lib/doc.svelte.ts'
  import { outputSize } from '../../engine/scene.ts'
  import { t } from '../../shared/i18n.ts'
  import { isFit, type Aspect } from '../../shared/project.ts'
  import Icon from '../../ui/Icon.svelte'

  const aspect = $derived(doc.project!.style.aspect)
  const fit = $derived(isFit(doc.project!))
  const custom = $derived(typeof aspect === 'object' && !fit ? aspect : null)
  const options: Array<[string, string]> = $derived([
    ...(fit ? [['fit', t('Fit {ratio}', { ratio: typeof aspect === 'object' ? `${aspect.w}:${aspect.h}` : aspect })] as [string, string]] : []),
    ['auto', t('Auto', 'aspect ratio')],
    ['16:9', t('Wide 16:9')],
    ['9:16', t('Vertical 9:16')],
    ['4:5', t('Portrait 4:5')],
    ['1:1', t('Square 1:1')],
    ['custom', t('Custom', 'aspect ratio')],
  ])

  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

  const pick = (aspect: Aspect) =>
    edit((p) => {
      p.style.aspect = aspect
      delete p.style.fit
    })

  function choose(v: string) {
    let next: Aspect
    if (v === 'custom') {
      const { width, height } = outputSize(doc.project!, 1080)
      const g = gcd(width, height)
      next = { w: width / g, h: height / g }
    } else next = v as Aspect
    pick(next)
  }

  // Ratios past 5:1 either way make outputs no encoder or platform accepts.
  function setTerm(key: 'w' | 'h', raw: string) {
    const v = Number(raw)
    if (!custom || !(v > 0)) return
    const other = key === 'w' ? custom.h : custom.w
    const clamped = Math.min(Math.max(v, other / 5), other * 5)
    pick({ ...custom, [key]: Math.round(clamped * 100) / 100 })
  }
</script>

<div class="aspect">
  <label class="pick">
    <Icon name="aspect" size={16} />
    <select aria-label={t('Aspect ratio')} value={fit ? 'fit' : custom ? 'custom' : (aspect as string)} onchange={(e) => choose(e.currentTarget.value)}>
      {#each options as [value, label] (value)}<option {value}>{label}</option>{/each}
    </select>
    <Icon name="chevron" size={14} />
  </label>
  {#if custom}
    <input type="number" min="0.1" step="any" value={custom.w} aria-label={t('Aspect width')} onchange={(e) => { setTerm('w', e.currentTarget.value); e.currentTarget.value = String(custom?.w ?? '') }} />
    <span aria-hidden="true">:</span>
    <input type="number" min="0.1" step="any" value={custom.h} aria-label={t('Aspect height')} onchange={(e) => { setTerm('h', e.currentTarget.value); e.currentTarget.value = String(custom?.h ?? '') }} />
  {/if}
</div>

<style>
  .aspect { display: flex; align-items: center; gap: 6px; color: var(--fg-secondary); }
  .pick { position: relative; display: flex; align-items: center; height: 28px; border-radius: var(--radius-sm); color: var(--fg-default); }
  .pick:hover { background: var(--surface-hover); }
  .pick:has(select:focus-visible) { outline: 2px solid var(--brand); }
  .pick > :global(.icon:first-child) { position: absolute; left: 8px; color: var(--fg-secondary); pointer-events: none; }
  .pick > :global(.icon:last-child) { position: absolute; right: 6px; color: var(--fg-secondary); pointer-events: none; }
  select { field-sizing: content; height: 100%; padding: 0 26px 0 30px; border: 0; background: none; appearance: none; font-size: 12.5px; font-weight: 500; }
  select:focus-visible { outline: none; }
  input { width: 52px; height: var(--control-h); padding: 0 6px; border: 0; border-radius: var(--radius-sm); background: var(--surface-100); box-shadow: var(--hairline); font-size: 12.5px; text-align: center; font-variant-numeric: tabular-nums; }
  input::-webkit-inner-spin-button { display: none; }
</style>
