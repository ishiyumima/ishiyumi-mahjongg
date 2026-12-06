<script lang="ts">
  // Small line icon in front of a button label; takes the text colour.
  let { n }: { n: 'back' | 'hint' | 'restart' | 'level' | 'new' | 'pause' | 'play' | 'shuffle' | 'pass' | 'resign' | 'swap' | 'menu' | 'trophy' | 'more' | 'sound' | 'mute' | 'full' | 'window' } = $props()
  const P: Record<string, string> = {
    back: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z',
    restart: 'M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5',
    level: 'M5 20V14M12 20V9M19 20V4',
    new: 'M12 5v14M5 12h14',
    pause: 'M8 5v14M16 5v14',
    play: 'M7 4.5v15l12-7.5Z',
    shuffle: 'M3 7h4c4 0 6 10 10 10h4M3 17h4c1.5 0 2.7-1 3.7-2.3M13.3 9.3C14.3 8 15.5 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3',
    pass: 'M5 5l9 7-9 7ZM18 5v14',
    resign: 'M6 21V4M6 5h12l-3 4 3 4H6',
    swap: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
    sound: 'M4 9v6h4l5 4V5L8 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
    mute: 'M4 9v6h4l5 4V5L8 9H4ZM17 9l5 6M22 9l-5 6',
    full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    window: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    trophy: 'M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8.5 20h7',
    menu: 'M4 11l8-7 8 7M6 10v10h4v-6h4v6h4V10',
  }
</script>

<svg class="bi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={P[n]} /></svg>

<style>
  .bi { width: 1.1em; height: 1.1em; vertical-align: -0.2em; margin-right: 0.35em; }
</style>
