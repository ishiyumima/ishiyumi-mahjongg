import { shuffle, type Rng } from '../../core/rng'

/** A board of n x n cells split into blocks of bw x bh cells. 0 means empty. */
export interface Spec { n: number; bw: number; bh: number }
export const SPEC6: Spec = { n: 6, bw: 3, bh: 2 }
export const SPEC9: Spec = { n: 9, bw: 3, bh: 3 }

function peersOf(s: Spec): number[][] {
  return Array.from({ length: s.n * s.n }, (_, i) => {
    const r = Math.floor(i / s.n), c = i % s.n
    const set = new Set<number>()
    for (let k = 0; k < s.n; k++) { set.add(r * s.n + k); set.add(k * s.n + c) }
    const r0 = r - (r % s.bh), c0 = c - (c % s.bw)
    for (let y = 0; y < s.bh; y++) for (let x = 0; x < s.bw; x++) set.add((r0 + y) * s.n + c0 + x)
    set.delete(i)
    return [...set]
  })
}
const cache = new Map<string, number[][]>()
const peers = (s: Spec) => {
  const k = `${s.n}${s.bw}${s.bh}`
  if (!cache.has(k)) cache.set(k, peersOf(s))
  return cache.get(k)!
}

/** Counts solutions (stops at `limit`) and, if `out` is given, leaves the first one in it. Tries the values in `order`. */
export function solve(grid: number[], s: Spec, limit = 2, out?: number[], order?: number[]): number {
  const p = peers(s)
  const g = [...grid]
  const vals = order ?? Array.from({ length: s.n }, (_, i) => i + 1)
  let count = 0
  const rec = (): void => {
    let best = -1, bestOpts: number[] = []
    for (let i = 0; i < g.length; i++) {
      if (g[i]) continue
      const used = new Set(p[i].map((j) => g[j]))
      const opts = vals.filter((v) => !used.has(v))
      if (best < 0 || opts.length < bestOpts.length) { best = i; bestOpts = opts }
      if (!opts.length) return
    }
    if (best < 0) { count++; if (count === 1 && out) out.splice(0, out.length, ...g); return }
    for (const v of bestOpts) {
      g[best] = v
      rec()
      if (count >= limit) return
    }
    g[best] = 0
  }
  rec()
  return count
}

/** A puzzle with exactly one solution and about `clues` given cells (fewer if no more can be removed). */
export function generate(s: Spec, clues: number, r: Rng): { puzzle: number[]; solution: number[] } {
  const solution: number[] = []
  solve(Array(s.n * s.n).fill(0), s, 1, solution, shuffle(Array.from({ length: s.n }, (_, i) => i + 1), r))
  const puzzle = [...solution]
  let left = puzzle.length
  for (const i of shuffle(puzzle.map((_, i) => i), r)) {
    if (left <= clues) break
    const keep = puzzle[i]
    puzzle[i] = 0
    if (solve(puzzle, s, 2) !== 1) puzzle[i] = keep
    else left--
  }
  return { puzzle, solution }
}

/** Cells that share a value with a peer. */
export function conflicts(grid: number[], s: Spec): Set<number> {
  const p = peers(s), bad = new Set<number>()
  grid.forEach((v, i) => { if (v && p[i].some((j) => grid[j] === v)) bad.add(i) })
  return bad
}
