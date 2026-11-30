import { canStore } from './consent.svelte'
import { settings } from './settings.svelte'

/**
 * A top 10 per game and variant (key). Lower is better for 'time', higher for 'score'.
 * Kept in memory for the visit; written to the browser only if the player allowed it.
 */
const KEY = 'ishiyumi.records'
export const TOP = 10

export interface Entry { v: number; d: number; n: string } // value, date (ms), player name
type Store = Record<string, Entry[]>

function stored(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, Entry[] | number>
    // older versions kept one number per key
    return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v : [{ v, d: 0, n: '' }]]))
  } catch {
    return {}
  }
}

let mem: Store = canStore() ? stored() : {}

export function top(id: string): Entry[] {
  return mem[id] ?? []
}

/** All results, for export. */
export const allRecords = (): Store => mem

/** Replaces all results (import) and stores them if allowed. */
export function replaceRecords(s: Store) {
  mem = s
  flush()
}

/** The best value of a key, if there is one. */
export function best(id: string): number | undefined {
  return top(id)[0]?.v
}

/** Writes the results of this visit to the browser (after the player said yes). */
export function flush() {
  if (!canStore()) return
  try {
    const old = stored()
    localStorage.setItem(KEY, JSON.stringify({ ...old, ...mem }))
  } catch { /* ignore */ }
}

/** Deletes everything this game stored in the browser (settings and results). */
export function forget() {
  mem = {}
  try { localStorage.removeItem(KEY); localStorage.removeItem('ishiyumi.settings'); localStorage.removeItem('ishiyumi.layouts') } catch { /* ignore */ }
}

/** Enters a result. Returns its place in the top 10 (1 = new record), or 0 if it did not make it. */
export function submit(id: string, value: number, kind: 'time' | 'score'): number {
  const list = [...top(id)]
  const better = (a: number, b: number) => (kind === 'time' ? a < b : a > b)
  let rank = list.findIndex((e) => better(value, e.v)) // equal values stay ahead of the newcomer
  if (rank < 0) rank = list.length
  if (rank >= TOP) return 0
  list.splice(rank, 0, { v: value, d: Date.now(), n: (settings.playerName || 'Player').trim().slice(0, 16) })
  mem[id] = list.slice(0, TOP)
  flush()
  return rank + 1
}

export function rankNote(rank: number): string {
  return rank === 1 ? ' – new record!' : rank > 1 ? ` – place ${rank} in the top 10` : ''
}

export function fmtTime(sec: number): string {
  const s = Math.floor(sec)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
