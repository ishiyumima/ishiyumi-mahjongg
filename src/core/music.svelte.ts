import { asset, settings, tracks } from './settings.svelte'

/** One looping background track for the whole app. Browsers block sound before the first click, so it starts then. */
/** Pages that play sounds themselves (the sounds debug page) hold the background music back. */
export const musicHold = $state({ value: false })
/** The page is in the background (other tab, minimised, phone locked, installed app switched away): no music. */
const hidden = $state({ value: document.hidden })

let audio: HTMLAudioElement | null = null
let loaded = ''
let fading = false, fadeRaf = 0
const FADE_MS = 8000 // the music starts at silence and swells slowly

/** Raise the volume from 0 to the chosen volume; p * p keeps the first seconds very quiet. The chosen volume is read on every step. */
function fadeIn() {
  cancelAnimationFrame(fadeRaf); fading = true
  const t0 = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / FADE_MS)
    if (audio) audio.volume = settings.musicVolume * p * p
    if (p < 1 && audio && !audio.paused) fadeRaf = requestAnimationFrame(step)
    else fading = false
  }
  fadeRaf = requestAnimationFrame(step)
}

function sync() {
  const t = tracks.find((x) => x.id === settings.track) ?? tracks[0]
  if (!audio) { audio = new Audio(); audio.loop = true }
  if (loaded !== t.id) { audio.src = asset('music/' + t.file); loaded = t.id }
  if (!(settings.musicVolume > 0 && !musicHold.value && !hidden.value)) { cancelAnimationFrame(fadeRaf); fading = false; audio.pause(); return }
  if (audio.paused) { // starting (the first click, or music switched on): from silence
    audio.volume = 0
    audio.play().catch(() => { /* blocked until a click; retried on the next one */ })
    fadeIn() // runs while the audio plays; it ends by itself if the browser blocked playback
  } else {
    if (!fading) audio.volume = settings.musicVolume
    audio.play().catch(() => {})
  }
}

export function installMusic() {
  $effect.root(() => {
    $effect(() => { settings.musicVolume; settings.track; musicHold.value; hidden.value; sync() })
  })
  document.addEventListener('visibilitychange', () => (hidden.value = document.hidden))
  addEventListener('pagehide', () => (hidden.value = true)) // some mobile browsers skip visibilitychange when the app is closed
  addEventListener('pageshow', () => (hidden.value = document.hidden))
  addEventListener('pointerdown', () => { if (settings.musicVolume > 0 && !musicHold.value && audio?.paused) sync() })
  addEventListener('keydown', () => { if (settings.musicVolume > 0 && !musicHold.value && audio?.paused) sync() })
}
