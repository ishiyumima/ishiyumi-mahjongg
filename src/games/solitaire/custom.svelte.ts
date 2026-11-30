import { canStore } from '../../core/consent.svelte'
import { parseLay } from './lay'
import { unzip } from './zip'

/** The player's uploaded layouts. Kept in memory; written to the browser only if the player allowed it. */
export const KEY = 'ishiyumi.layouts'
export interface Mine { title: string; tiles: [number, number, number][] }

function stored(): Mine[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((m) => m && typeof m.title === 'string' && Array.isArray(m.tiles)) : []
  } catch {
    return []
  }
}

export const mine = $state<{ list: Mine[] }>({ list: canStore() ? stored() : [] })

/** Id for the high scores of an uploaded layout: its title plus a short hash of the tiles (two files may share a title). */
export function mineId(m: Mine): string {
  let h = 5381
  for (const c of JSON.stringify(m.tiles)) h = (h * 33 + c.charCodeAt(0)) >>> 0
  return `custom:${m.title}#${h.toString(36)}`
}

export function flushMine() {
  if (!canStore()) return
  try { localStorage.setItem(KEY, JSON.stringify(mine.list)) } catch { /* storage full or blocked: keep going */ }
}

export function removeMine(m: Mine) {
  mine.list = mine.list.filter((x) => x !== m)
  flushMine()
}

/** Adds the layouts from .lay and .zip files. Returns how many were new and the problems found. */
export async function addFiles(files: File[]): Promise<{ added: number; problems: string[] }> {
  const problems: string[] = []
  let added = 0
  const take = (name: string, bytes: ArrayBuffer | Uint8Array) => {
    try {
      const { title, spots } = parseLay(new TextDecoder('latin1').decode(bytes))
      const tiles = spots.map((s) => [s.l, s.x, s.y] as [number, number, number])
      if (mine.list.some((m) => JSON.stringify(m.tiles) === JSON.stringify(tiles))) return // already there
      mine.list.push({ title, tiles })
      added++
    } catch (e) {
      problems.push(`${name}: ${e instanceof Error ? e.message : 'unreadable'}`)
    }
  }
  for (const f of files) {
    if (/\.zip$/i.test(f.name)) {
      try {
        const entries = (await unzip(await f.arrayBuffer())).filter((e) => /\.lay$/i.test(e.name))
        if (!entries.length) problems.push(`${f.name}: no .lay files inside.`)
        for (const e of entries) take(e.name, e.data)
      } catch (e) {
        problems.push(`${f.name}: ${e instanceof Error ? e.message : 'unreadable'}`)
      }
    } else take(f.name, await f.arrayBuffer())
  }
  flushMine()
  return { added, problems }
}
