<script lang="ts">
  import { allow, consent, decline } from '../core/privacy'
</script>

{#if consent.value === null}
  <div class="banner" role="dialog" aria-label="Storage">
    <p>
      May this game save your <strong>high scores and settings</strong> in this browser?
      They stay on your device. Nothing else is stored, nothing is sent anywhere, and there is no tracking.
    </p>
    <div class="btns">
      <button class="primary" onclick={allow}>Allow</button>
      <button onclick={decline}>No thanks</button>
    </div>
  </div>
{/if}

<style>
  .banner { position: fixed; left: 50%; bottom: 1rem; transform: translateX(-50%); z-index: 5000; width: min(40rem, calc(100% - 2rem)); display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; justify-content: space-between; background: var(--panel); border: 1px solid var(--accent); border-radius: 12px; padding: 0.9rem 1.2rem; box-shadow: 0 6px 24px rgba(0, 0, 0, 0.6); }
  p { margin: 0; flex: 1 1 18rem; font-size: 0.95rem; line-height: 1.4; }
  .btns { display: flex; gap: 0.6rem; }
</style>
