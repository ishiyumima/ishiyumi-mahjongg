<script lang="ts">
  import Tile from '../core/Tile.svelte'
  import SmallTile from '../core/SmallTile.svelte'
  import layouts from '../content/layouts.json'
  // A little picture of what each game is about, drawn from the game's own tiles. 120 x 84 px.
  let { id }: { id: string } = $props()
</script>

<div class="icon">
  {#if id === 'solitaire'}
    <!-- a stack: free tiles at the edges, covered ones below -->
    {#each [[8, 6, 40], [8, 42, 40], [8, 74, 40]] as [k, x, y]}<Tile kind={k} w={32} {x} {y} />{/each}
    {#each [[26, 24, 22], [20, 58, 22]] as [k, x, y]}<Tile kind={k} w={32} {x} {y} />{/each}
    <Tile kind={42} w={32} x={41} y={4} />
  {:else if id === 'solitaire-2p'}
    <Tile kind={33} w={34} x={12} y={26} />
    <Tile kind={33} w={34} x={74} y={26} />
    <span class="badge" style="left:0;top:8px">1</span>
    <span class="badge two" style="left:92px;top:8px">2</span>
    <svg width="120" height="84"><path d="M50 47 Q60 43 70 47" stroke="#e0bd78" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8" /></svg>
  {:else if id === 'suiro'}
    <Tile kind={38} w={30} x={6} y={6} />
    <Tile kind={38} w={30} x={84} y={38} />
    <svg width="120" height="84">
      <path d="M36 24 H54 Q60 24 60 30 V52 Q60 58 66 58 H84" fill="none" stroke="#e0bd78" stroke-width="4" stroke-linecap="round" opacity="0.9" />
    </svg>
  {:else if id === 'memory'}
    <Tile kind={8} w={34} x={14} y={22} down />
    <Tile kind={20} w={34} x={70} y={22} />
    <span class="q">?</span>
  {:else if id === 'mure'}
    {#each [[1, 1, 2], [3, 1, 2], [3, 3, 2]] as row, r}
      {#each row as k, c}<SmallTile kind={k} size={26} x={21 + c * 28} y={0 + r * 28} glow={k === 1} />{/each}
    {/each}
  {:else if id === 'suberi'}
    {#each [0, 0, 7, 0] as k, i}<SmallTile kind={k} size={22} x={4 + i * 25} y={52} />{/each}
    <div class="slot" style="left:104px;top:52px"></div>
    <SmallTile kind={0} size={22} x={104} y={10} />
    <svg width="120" height="84"><path d="M114 33 C112 39 116 43 115 47 M110 43 Q113 47 115 49 Q117 47 120 43" stroke="#e0bd78" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" /></svg>
  {:else if id === 'irekae'}
    {#each [1, 1, 3] as k, c}<SmallTile kind={k} size={24} x={24 + c * 28} y={4} glow={k === 1} />{/each}
    {#each [2, 4, 1] as k, c}<SmallTile kind={k} size={24} x={24 + c * 28} y={44} />{/each}
    <svg width="120" height="84"><path d="M80 41 C78 38 82 35 80 32 M76 36 Q79 32 80 31 Q82 33 85 36" stroke="#e0bd78" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" /></svg>
  {:else if id === 'sudoku'}
    {#each [[18, 19, 0], [20, 0, 18], [0, 21, 19]] as row, r}
      {#each row as k, c}
        {#if k}<Tile kind={k} w={24} x={20 + c * 28} y={r * 29 - 2} />{:else}<div class="gap" style="left:{20 + c * 28}px;top:{r * 29 - 2}px"></div>{/if}
      {/each}
    {/each}
  {:else if id === 'yumi'}
    {#each [[0, 1, 1, 2], [3, 0, 2, 3]] as row, r}
      {#each row as k, c}<SmallTile kind={k} size={22} x={14 + c * 24 + (r % 2) * 12} y={2 + r * 21} />{/each}
    {/each}
    <SmallTile kind={1} size={22} x={49} y={56} />
    <svg width="120" height="84"><path d="M60 52 C58 48 62 44 60 41 M55 46 Q58 42 60 40 Q62 42 65 46" stroke="#e0bd78" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" /></svg>
  {:else if id === 'go'}
    <svg width="120" height="84">
      <rect x="14" y="6" width="92" height="72" rx="6" fill="#d9b56b" stroke="#4d4126" stroke-width="2" />
      {#each [0, 1, 2, 3] as k}
        <line x1="26" y1={18 + k * 16} x2="94" y2={18 + k * 16} stroke="#3b2d14" /><line x1={26 + k * 22.6} y1="18" x2={26 + k * 22.6} y2="66" stroke="#3b2d14" />
      {/each}
      <circle cx="48.6" cy="34" r="9" fill="#151515" /><circle cx="71.2" cy="50" r="9" fill="#f2ecdc" stroke="#999" />
      <circle cx="71.2" cy="34" r="9" fill="#151515" /><circle cx="48.6" cy="50" r="9" fill="#f2ecdc" stroke="#999" />
    </svg>
  {:else if id === 'ochimono'}
    {#each [3, 0, 4] as k, i}<SmallTile kind={k} size={20} x={50} y={i * 20} />{/each}
    {#each [[2, 30], [4, 50], [0, 70]] as [k, x]}<SmallTile kind={k} size={20} {x} y={64} />{/each}
    <svg width="120" height="84"><path d="M88 12 C85 22 91 30 88 39 M83 34 Q86 38 88 41 Q90 38 93 34" stroke="#e0bd78" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" /></svg>
  {/if}
</div>

<style>
  .icon { position: relative; width: 120px; height: 84px; margin-bottom: 0.3rem; }
  svg { position: absolute; inset: 0; pointer-events: none; }
  .badge { position: absolute; width: 26px; height: 26px; border-radius: 50%; background: #4f6f8f; color: #f4ecd8; border: 2px solid #e8dcc0; display: grid; place-items: center; font-weight: 700; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5); }
  .badge.two { background: #a9503b; }
  .q { position: absolute; left: 59px; top: 43px; transform: translate(-50%, -50%); line-height: 1; font-size: 1.6rem; font-weight: 700; color: #e8dcc0; text-shadow: 0 1px 3px #000; }
  .gap { position: absolute; width: 24px; height: 30px; border: 2px solid #e0bd78; border-radius: 4px; opacity: 0.45; }
  .slot { position: absolute; width: 22px; height: 22px; border: 2px solid #e0bd78; border-radius: 4px; opacity: 0.45; }
</style>
