import type { Rng } from '../../core/rng'

export const EMPTY = 0, BLACK = 1, WHITE = 2
export type Color = 1 | 2
export const other = (c: Color): Color => (c === BLACK ? WHITE : BLACK)

export interface State {
  n: number
  cells: Uint8Array
  ko: number // point that may not be played right now (simple ko), -1 if none
  caps: [number, number] // stones captured by black, by white
}

export const newState = (n: number): State => ({ n, cells: new Uint8Array(n * n), ko: -1, caps: [0, 0] })

const nbrCache = new Map<number, number[][]>()
export function nbrs(n: number): number[][] {
  let t = nbrCache.get(n)
  if (!t) {
    t = Array.from({ length: n * n }, (_, i) => {
      const x = i % n, y = Math.floor(i / n), out: number[] = []
      if (x > 0) out.push(i - 1)
      if (x < n - 1) out.push(i + 1)
      if (y > 0) out.push(i - n)
      if (y < n - 1) out.push(i + n)
      return out
    })
    nbrCache.set(n, t)
  }
  return t
}

/** The connected group at i and its liberties. */
export function groupAt(s: State, i: number): { stones: number[]; libs: number } {
  const nb = nbrs(s.n), c = s.cells[i]
  const seen = new Set<number>([i]), libs = new Set<number>(), stack = [i]
  while (stack.length) {
    const p = stack.pop()!
    for (const q of nb[p]) {
      const v = s.cells[q]
      if (v === EMPTY) libs.add(q)
      else if (v === c && !seen.has(q)) { seen.add(q); stack.push(q) }
    }
  }
  return { stones: [...seen], libs: libs.size }
}

/** Plays a stone: returns the new state, or null if the move is illegal (occupied, ko, suicide). */
export function tryPlay(s: State, i: number, color: Color): State | null {
  if (s.cells[i] !== EMPTY || i === s.ko) return null
  const t: State = { n: s.n, cells: Uint8Array.from(s.cells), ko: -1, caps: [s.caps[0], s.caps[1]] }
  t.cells[i] = color
  const captured: number[] = []
  for (const q of nbrs(s.n)[i]) {
    if (t.cells[q] === other(color)) {
      const g = groupAt(t, q)
      if (g.libs === 0) for (const st of g.stones) { t.cells[st] = EMPTY; captured.push(st) }
    }
  }
  const own = groupAt(t, i)
  if (own.libs === 0) return null
  t.caps[color - 1] += captured.length
  if (captured.length === 1 && own.stones.length === 1 && own.libs === 1) t.ko = captured[0]
  return t
}

/** A point surrounded only by own stones (and the edge): filling it would only hurt. */
export function isOwnEye(s: State, i: number, color: Color): boolean {
  return s.cells[i] === EMPTY && nbrs(s.n)[i].every((q) => s.cells[q] === color)
}

/** Tromp-Taylor area score: stones plus empty regions that touch only one colour. Komi goes to white. */
export function score(s: State, komi: number): { black: number; white: number } {
  const nb = nbrs(s.n), seen = new Set<number>()
  let black = 0, white = komi
  for (let i = 0; i < s.cells.length; i++) {
    if (s.cells[i] === BLACK) black++
    else if (s.cells[i] === WHITE) white++
    else if (!seen.has(i)) {
      const region = [i], stack = [i]
      seen.add(i)
      const touch = new Set<number>()
      while (stack.length) {
        for (const q of nb[stack.pop()!]) {
          if (s.cells[q] === EMPTY) { if (!seen.has(q)) { seen.add(q); region.push(q); stack.push(q) } } else touch.add(s.cells[q])
        }
      }
      if (touch.size === 1) { if (touch.has(BLACK)) black += region.length; else white += region.length }
    }
  }
  return { black, white }
}

function randomLegal(s: State, color: Color, rnd: Rng): { i: number; next: State } | null {
  const empties: number[] = []
  for (let i = 0; i < s.cells.length; i++) if (s.cells[i] === EMPTY) empties.push(i)
  while (empties.length) {
    const k = Math.floor(rnd() * empties.length)
    const i = empties[k]
    empties[k] = empties[empties.length - 1]; empties.pop()
    if (isOwnEye(s, i, color)) continue
    const next = tryPlay(s, i, color)
    if (next) return { i, next }
  }
  return null
}

/** Plays random moves for both sides until both pass; returns black minus white (komi included). */
export function playout(start: State, toMove: Color, komi: number, rnd: Rng): number {
  let s = start, c = toMove, passes = 0
  for (let m = 0; passes < 2 && m < s.n * s.n * 2; m++) {
    const mv = randomLegal(s, c, rnd)
    if (mv) { s = mv.next; passes = 0 } else passes++
    c = other(c)
  }
  const sc = score(s, komi)
  return sc.black - sc.white
}

const tick = () => new Promise<void>((r) => setTimeout(r, 0))

/** Empty points within two steps of a stone (all points on an empty board): far-away moves are rarely worth a look. */
function nearStones(s: State): Set<number> | null {
  const near = new Set<number>()
  let any = false
  for (let i = 0; i < s.cells.length; i++) {
    if (!s.cells[i]) continue
    any = true
    const x = i % s.n, y = Math.floor(i / s.n)
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx, ny = y + dy
      if (nx >= 0 && ny >= 0 && nx < s.n && ny < s.n) near.add(ny * s.n + nx)
    }
  }
  return any ? near : null
}

/**
 * Flat Monte Carlo within a time budget: candidate moves take turns at one random game to the end each;
 * the move with the best win rate is played. `blunder` is the chance of a random move instead (weak levels).
 * Returns -1 for pass.
 */
export async function chooseMove(s: State, color: Color, komi: number, budgetMs: number, blunder: number, rnd: Rng): Promise<number> {
  const near = nearStones(s)
  let cands: { i: number; next: State; wins: number; plays: number }[] = []
  for (let i = 0; i < s.cells.length; i++) {
    if (s.cells[i] !== EMPTY || isOwnEye(s, i, color) || (near && !near.has(i))) continue
    const next = tryPlay(s, i, color)
    if (next) cands.push({ i, next, wins: 0, plays: 0 })
  }
  if (!cands.length) return -1
  if (rnd() < blunder) return cands[Math.floor(rnd() * cands.length)].i
  cands = cands.map((c) => [rnd(), c] as const).sort((a, b) => a[0] - b[0]).map(([, c]) => c)
  const end = performance.now() + budgetMs
  for (let round = 0, n = 0; performance.now() < end; round++) {
    for (const c of cands) {
      const d = playout(c.next, other(color), komi, rnd)
      c.plays++
      if (color === BLACK ? d > 0 : d < 0) c.wins++
      if (++n % 6 === 0) { await tick(); if (performance.now() >= end) break }
    }
  }
  let best = cands[0], bestRate = -1
  for (const c of cands) if (c.plays && c.wins / c.plays > bestRate) { best = c; bestRate = c.wins / c.plays }
  return best.i
}
