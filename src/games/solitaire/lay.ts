import type { Spot } from './engine'

/**
 * Parses a .lay layout file (a plain text format that several Mahjong solitaire games use): a version line, a title, then 5 layers of 34 x 20 half-tile cells
 * in one line ('1' = a tile whose top-left cell is here). Throws a readable Error if the file does not fit.
 */
export function parseLay(text: string): { title: string; spots: Spot[] } {
  const [, title = '', body = ''] = text.split(/\r?\n/)
  if (body.length !== 5 * 20 * 34) throw new Error('This is not a .lay layout file.')
  const spots: Spot[] = []
  for (let i = 0; i < body.length; i++) if (body[i] === '1') spots.push({ l: Math.floor(i / 680), x: (i % 680) % 34, y: Math.floor((i % 680) / 34) })
  if (!spots.length || spots.length % 2 || spots.length > 144) throw new Error(`A layout needs an even number of tiles, at most 144 (this one has ${spots.length}).`)
  return { title: title.trim() || 'Custom layout', spots }
}
