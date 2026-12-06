import tilesetsJson from '../content/tilesets.json'
import smallsetsJson from '../content/smallsets.json'
import backgroundsJson from '../content/backgrounds.json'

/** Imported (AI-made) entries first, alphabetically; the generated ones (Ivory, Nature, Gems, the five drawn backgrounds) come last. */
const imported = (e: { id: string }) => (e as { imported?: boolean }).imported === true
const sets = <T extends { id: string }>(list: T[]) => [...list.filter(imported).sort((a, b) => a.id.localeCompare(b.id)), ...list.filter((e) => !imported(e))]
const tilesets = sets(tilesetsJson)
const smallsets = sets(smallsetsJson)
const backgrounds = sets(backgroundsJson)

// For now only the reworked set can be chosen in the game; the debug pages still show every set.
const PLAYABLE = ['Forest Spirits']
const playableTilesets = tilesets.filter((t) => PLAYABLE.includes(t.id))
const playableSmallsets = smallsets.filter((t) => PLAYABLE.includes(t.id))

export { tilesets, smallsets, backgrounds, playableTilesets, playableSmallsets }

import { canStore } from './consent.svelte'

const KEY = 'ishiyumi.settings'
export const tracks = [
  { id: 'forest', title: 'Forest morning', file: 'forest.mp3' },
  { id: 'meadow', title: 'Sunny meadow', file: 'meadow.mp3' },
  { id: 'village', title: 'Village at dusk', file: 'village.mp3' },
]

const defaults = { tileset: 'Forest Spirits', smallSet: 'Forest Spirits', background: 'Quiet Stream', highlightFree: 0, cat: true, shadow: 1.5, tiltOn: false, tilt: 4, tiltX: 0, tiltY: 0, zoom: 1, musicVolume: 0.3, soundVolume: 1, track: 'forest', cardBack: 'waves', playerName: 'Player', players: ['Player'] as string[], profiles: {} as Record<string, Record<string, unknown>>, colors: {} as Record<string, string> }
export const cardBacks = [
  { id: 'waves', title: 'Waves (indigo)' },
  { id: 'lacquer', title: 'Red lacquer' },
  { id: 'ink', title: 'Ink (dark)' },
  { id: 'wood', title: 'Wood seal' },
]

/** Settings saved before the two volume sliders: the sound and music switches and one common volume. 0 means off now. */
export function migrate(o: Record<string, any>) {
  if ('volume' in o || 'music' in o) o.musicVolume = o.music === false ? 0 : o.volume ?? defaults.musicVolume
  if ('sound' in o) o.soundVolume = o.sound === false ? 0 : defaults.soundVolume
  delete o.volume; delete o.music; delete o.sound
  if (typeof o.highlightFree === 'boolean') o.highlightFree = o.highlightFree ? 0.25 : 0 // was a checkbox, is a slider (how dark)
  return o
}

function load(): typeof defaults {
  try {
    const saved = migrate(JSON.parse(localStorage.getItem(KEY) ?? '{}'))
    for (const p of Object.values(saved.profiles ?? {})) migrate(p as Record<string, any>)
    return { ...defaults, ...saved }
  } catch {
    return { ...defaults }
  }
}

/** User choices, kept in the browser only. */
export const settings = $state(load())
if (!settings.players.includes(settings.playerName)) settings.players.push(settings.playerName) // a name saved before the name list existed

/** Choices that belong to a player; saved under the player's name, restored when that name is picked. */
const PREFS = ['tileset', 'smallSet', 'background', 'highlightFree', 'cat', 'shadow', 'tiltOn', 'tilt', 'tiltX', 'tiltY', 'zoom', 'musicVolume', 'soundVolume', 'track', 'cardBack'] as const

export function switchPlayer(name: string) {
  save() // keep the previous player's choices
  settings.playerName = name
  if (!settings.players.includes(name)) settings.players.push(name)
  Object.assign(settings, settings.profiles[name]) // a new name keeps the current choices as its start
  save()
}

export const PLAYER_COLORS = ['#e0bd78', '#e07a6a', '#7ac28a', '#6aa8e0', '#b58ae0', '#e08ab8', '#e0a05a', '#8ad6d0']
/** The player's chosen colour, else one by position in the name list (so every name looks different). */
export function playerColor(name: string): string {
  return settings.colors[name] ?? PLAYER_COLORS[Math.max(0, settings.players.indexOf(name)) % PLAYER_COLORS.length]
}
export function setPlayerColor(name: string, color: string) {
  settings.colors[name] = color
  save()
}

export function removePlayer(name: string) {
  delete settings.colors[name]
  settings.players = settings.players.filter((p) => p !== name)
  delete settings.profiles[name]
  if (settings.playerName === name) switchPlayer(settings.players[0] ?? 'Player')
  else save()
}

export function save() {
  settings.profiles[settings.playerName] = Object.fromEntries(PREFS.map((k) => [k, settings[k]]))
  if (!canStore()) return
  try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch { /* private mode: keep going */ }
}

export const asset = (path: string) => import.meta.env.BASE_URL + 'assets/' + encodeURI(path)

export const currentTileset = () => playableTilesets.find((t) => t.id === settings.tileset) ?? playableTilesets[0]
export const currentSmallset = () => playableSmallsets.find((t) => t.id === settings.smallSet) ?? playableSmallsets[0]
export const currentBackground = () => backgrounds.find((b) => b.id === settings.background) ?? backgrounds[0]
