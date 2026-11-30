<script lang="ts">
  import { settings, save } from '../core/settings.svelte'
  import { allRecords, replaceRecords } from '../core/records'
  import { mine, flushMine } from '../games/solitaire/custom.svelte'
  import { canStore } from '../core/consent.svelte'
  // Export / import of everything the game keeps: settings, player names with their choices, and high scores.
  let { onclose }: { onclose: () => void } = $props()
  let note = $state('')

  function exportData() {
    const json = JSON.stringify({ app: 'ishiyumi', version: 1, settings: $state.snapshot(settings), records: $state.snapshot(allRecords()), layouts: $state.snapshot(mine.list) }, null, 1)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    a.download = 'ishiyumi-data.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function importData(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      const d = JSON.parse(await file.text())
      if (d?.app !== 'ishiyumi' || typeof d.settings !== 'object' || typeof d.records !== 'object') throw new Error()
      if (!confirm('Replace all current settings and high scores with the imported ones?')) return
      Object.assign(settings, d.settings)
      if (!Array.isArray(settings.players) || !settings.players.length) settings.players = [settings.playerName || 'Player']
      replaceRecords(d.records)
      if (Array.isArray(d.layouts)) { mine.list = d.layouts; flushMine() }
      save()
      note = canStore() ? 'Imported.' : 'Imported for this visit only: switch on "Remember high scores and settings" to keep it.'
    } catch {
      note = 'This is not a valid Ishiyumi data file.'
    }
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="back" role="presentation" onclick={onclose}>
  <div class="box" role="presentation" onclick={(e) => e.stopPropagation()}>
    <h2>Data</h2>
    <p>Save all your settings, player names, high scores and uploaded layouts to a file, or load them from one, e.g. on another device.</p>
    <div class="row">
      <button onclick={exportData}>⬇ Export</button>
      <label class="file">⬆ Import<input type="file" accept="application/json,.json" onchange={importData} /></label>
    </div>
    {#if note}<p class="note" role="status">{note}</p>{/if}
    <button class="primary close" onclick={onclose}>Close</button>
  </div>
</div>

<style>
  .back { position: fixed; inset: 0; z-index: 6000; background: rgba(0, 0, 0, 0.6); display: grid; place-items: center; padding: 1rem; }
  .box { max-width: 28rem; background: var(--panel); border: 1px solid var(--accent); border-radius: 12px; padding: 1.2rem 1.6rem; display: flex; flex-direction: column; gap: 0.7rem; line-height: 1.45; }
  h2 { margin: 0; }
  p { margin: 0; font-size: 0.95rem; }
  .row { display: flex; gap: 0.6rem; }
  .file { font: inherit; color: var(--text); background: #4a3a24; border: 1px solid var(--edge); border-radius: 6px; padding: 0.35rem 0.8rem; cursor: pointer; }
  .file:hover { background: #6b5634; }
  .file input { display: none; }
  .note { color: var(--accent); }
  .close { align-self: flex-end; }
</style>
