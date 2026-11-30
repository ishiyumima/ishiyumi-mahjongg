<script lang="ts">
  // "Back" that really goes back to the page before (e.g. from the debug pages to where you came from);
  // opened directly, it goes to the menu.
  let { fallback = '#/menu' }: { fallback?: string } = $props()
  const back = (e: MouseEvent) => { if (history.length > 1) { e.preventDefault(); history.back() } }
</script>

<a class="back" href={fallback} onclick={back}>← Back</a>

<style>
  .back { text-decoration: none; }
</style>
