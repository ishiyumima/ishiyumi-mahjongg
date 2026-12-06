<script lang="ts">
  let { onclose }: { onclose: () => void } = $props()
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="back" role="presentation" onclick={onclose}>
  <div class="box" role="presentation" onclick={(e) => e.stopPropagation()}>
    <h2>About</h2>
    <p>
      <strong>A fan project.</strong> Ishiyumi is independent and non-commercial, inspired by <strong>Kyodai Mahjongg</strong>
      by René-Gilles Deberdt (© 1997–2006, <a href="http://www.kyodai.com/" target="_blank" rel="noopener noreferrer">kyodai.com</a>).
      Not affiliated; please support the original.
    </p>
    <p><strong>Additions.</strong> Yumi, Uragaeshi and Mahjongg Sudoku are new games in the same spirit.</p>
    <p><strong>Private.</strong> Everything runs in your browser. Scores and settings stay on your device, and only if you allow it. No tracking, nothing is sent.</p>
    <p><strong>Source:</strong> <a href="https://github.com/ishiyumima/ishiyumi-mahjongg" target="_blank" rel="noopener noreferrer">github.com/ishiyumima/ishiyumi-mahjongg</a></p>
    <button class="primary" onclick={onclose}>Close</button>
  </div>
</div>

<style>
  .back { position: fixed; inset: 0; z-index: 6000; background: rgba(0, 0, 0, 0.6); display: grid; place-items: center; padding: 1rem; }
  .box { max-width: 36rem; max-height: 100%; overflow: auto; background: var(--panel); border: 1px solid var(--accent); border-radius: 12px; padding: 1.2rem 1.6rem; display: flex; flex-direction: column; gap: 0.9rem; line-height: 1.5; -webkit-user-select: text; user-select: text; }
  h2 { margin: 0; }
  p { margin: 0; font-size: 0.95rem; }
  button { align-self: flex-end; margin-top: 0.8rem; }
</style>
