import { settings, asset } from './settings.svelte'

export type Sfx = 'select' | 'done' | 'noway' | 'nomoves' | 'lost' | 'hover'
const cache = new Map<Sfx, HTMLAudioElement>()

export function play(name: Sfx) {
  if (settings.soundVolume <= 0 || document.hidden) return
  let a = cache.get(name)
  if (!a) cache.set(name, (a = new Audio(asset(`sounds/${name}.mp3`))))
  a.volume = settings.soundVolume
  a.currentTime = 0
  a.play().catch(() => { /* autoplay blocked before the first click */ })
}

/** The quiet falling chime for a lost game. */
export const playLost = () => play('lost')
