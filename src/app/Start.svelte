<script lang="ts">
  import { asset } from '../core/settings.svelte'
  import { play } from '../core/sound'
  import MuteButton from './MuteButton.svelte'
  import FullscreenButton from './FullscreenButton.svelte'
  // Start picture with the title. The play button is painted into the picture; an invisible link sits on it
  // and adds a slow shine sweeping over the stone and a few twinkling sparkles.
  const SPARKS = [[16, 22, 0], [84, 30, 1.3], [78, 84, 2.1], [24, 80, 0.7]] // x %, y %, delay
</script>

<div class="stage">
  <div class="mute"><FullscreenButton /><MuteButton /></div>
  <div class="art" style="background-image:url({asset('start/start.jpg')})">
    <a class="play" href="#/menu" aria-label="Play" onclick={() => play('select')}>
      <span class="halo"></span>
      <span class="clip"><span class="sheen"></span></span>
      {#each SPARKS as [x, y, d]}
        <svg class="spark" viewBox="0 0 20 20" style="left:{x}%;top:{y}%;animation-delay:{d}s" aria-hidden="true"><path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8Z" fill="#fffbe0" /></svg>
      {/each}
    </a>
  </div>
</div>

<style>
  .mute { display: flex; gap: 0.4rem; position: absolute; top: 0.7rem; right: 0.9rem; z-index: 2; }
  .stage { position: fixed; inset: 0; overflow: hidden; background: linear-gradient(#dcebd9, #bcd6b0 45%, #3d6a22); }
  /* "cover" for a 16:9 picture, but never zoomed beyond the middle 52 % (title and button): on tall screens the
     picture stays smaller and a soft sky-to-grass gradient fills the rest, the picture's top and bottom edges fading into it */
  .art { position: absolute; left: 50%; top: 50%; width: max(100vw, min(177.78vh, 192vw)); aspect-ratio: 16 / 9; transform: translate(-50%, -50%); background-size: 100% 100%;
    -webkit-mask-image: linear-gradient(transparent, #000 8%, #000 92%, transparent); mask-image: linear-gradient(transparent, #000 8%, #000 92%, transparent); }
  /* sits exactly on the painted button */
  .play { position: absolute; left: 50%; top: 78.1%; width: 19.4%; aspect-ratio: 1; transform: translate(-50%, -50%); display: block; border-radius: 50%; outline: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .halo { position: absolute; inset: 0; border-radius: 50%; box-shadow: 0 0 22px 6px rgba(255, 236, 150, 0.35); opacity: 0.55; animation: halo 3.2s ease-in-out infinite; }
  .clip { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
  .sheen { position: absolute; top: -10%; bottom: -10%; width: 55%; left: -60%; transform: skewX(-18deg); background: linear-gradient(90deg, transparent, rgba(255, 255, 240, 0.35) 40%, rgba(255, 252, 215, 0.75) 52%, rgba(255, 255, 240, 0.35) 62%, transparent); mix-blend-mode: normal; animation: sweep 5.5s ease-in-out infinite; }
  .spark { position: absolute; width: 9%; transform: translate(-50%, -50%) scale(0); opacity: 0; filter: drop-shadow(0 0 5px #fff6b0); animation: twinkle 3.6s ease-in-out infinite; pointer-events: none; }
  .play:hover .halo, .play:focus-visible .halo { opacity: 1; animation: none; box-shadow: 0 0 34px 12px rgba(255, 236, 150, 0.6); }
  .play:hover .sheen, .play:focus-visible .sheen { animation-duration: 1.6s; }
  .play:focus-visible { outline: 3px solid #ffe9a0; outline-offset: 4px; }
  @keyframes sweep { 0% { left: -60%; } 45%, 100% { left: 120%; } } /* sweeps once, then rests */
  @keyframes halo { 50% { opacity: 0.95; } }
  @keyframes twinkle { 0%, 55%, 100% { transform: translate(-50%, -50%) scale(0) rotate(0deg); opacity: 0; } 70% { transform: translate(-50%, -50%) scale(1) rotate(45deg); opacity: 1; } 85% { transform: translate(-50%, -50%) scale(0.4) rotate(90deg); opacity: 0.4; } }
  @media (prefers-reduced-motion: reduce) { .halo, .sheen, .spark { animation: none; } .spark { display: none; } }
</style>
