/** Staggered rows of tiles hang from the ceiling. Rows alternate between W and W-1 tiles; `shift` flips which kind a row is. */
export const W = 11
export const ROWS = 16

export type Grid = { rows: number[][]; shift: number } // rows[r][c]: kind or -1

export const rowLen = (g: Grid, r: number) => ((r + g.shift) % 2 ? W - 1 : W)
export const isShort = (g: Grid, r: number) => (r + g.shift) % 2 === 1

export function newGrid(): Grid {
  return { rows: Array.from({ length: ROWS }, () => Array(W).fill(-1)), shift: 0 }
}

export const get = (g: Grid, r: number, c: number) => (r < 0 || r >= ROWS || c < 0 || c >= rowLen(g, r) ? -2 : g.rows[r][c])

/** The up to six cells touching (r, c). */
export function neighbors(g: Grid, r: number, c: number): [number, number][] {
  const o = isShort(g, r) ? 0 : -1 // short rows sit half a tile to the right
  const list: [number, number][] = [[r, c - 1], [r, c + 1], [r - 1, c + o], [r - 1, c + o + 1], [r + 1, c + o], [r + 1, c + o + 1]]
  return list.filter(([y, x]) => get(g, y, x) !== -2)
}

/** Centre of a cell, with tile diameter d. */
export function centre(g: Grid, r: number, c: number, d: number): { x: number; y: number } {
  return { x: c * d + d / 2 + (isShort(g, r) ? d / 2 : 0), y: r * d * 0.866 + d / 2 }
}

/** Connected cells of the same kind as (r, c). */
export function cluster(g: Grid, r: number, c: number): [number, number][] {
  const k = get(g, r, c)
  if (k < 0) return []
  const seen = new Set([r * 100 + c]), out: [number, number][] = [[r, c]]
  for (let i = 0; i < out.length; i++) {
    for (const [y, x] of neighbors(g, out[i][0], out[i][1])) {
      if (get(g, y, x) === k && !seen.has(y * 100 + x)) { seen.add(y * 100 + x); out.push([y, x]) }
    }
  }
  return out
}

/** Tiles that no longer hang from the ceiling (not connected to row 0). */
export function loose(g: Grid): [number, number][] {
  const seen = new Set<number>(), stack: [number, number][] = []
  for (let c = 0; c < rowLen(g, 0); c++) if (g.rows[0][c] >= 0) { seen.add(c); stack.push([0, c]) }
  while (stack.length) {
    const [r, c] = stack.pop()!
    for (const [y, x] of neighbors(g, r, c)) if (get(g, y, x) >= 0 && !seen.has(y * 100 + x)) { seen.add(y * 100 + x); stack.push([y, x]) }
  }
  const out: [number, number][] = []
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < rowLen(g, r); c++) if (g.rows[r][c] >= 0 && !seen.has(r * 100 + c)) out.push([r, c])
  return out
}

/** The empty cell next to the tiles (or on the ceiling row) that is nearest to the point (x, y). */
export function snap(g: Grid, x: number, y: number, d: number): [number, number] | null {
  let best: [number, number] | null = null, bestD = Infinity
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < rowLen(g, r); c++) {
    if (g.rows[r][c] >= 0) continue
    if (r > 0 && !neighbors(g, r, c).some(([a, b]) => get(g, a, b) >= 0)) continue
    const p = centre(g, r, c, d), dist = (p.x - x) ** 2 + (p.y - y) ** 2
    if (dist < bestD) { bestD = dist; best = [r, c] }
  }
  return best
}

/** Push everything down one row and fill the new top row. */
export function addRow(g: Grid, kinds: number, rnd: () => number): void {
  g.rows.pop()
  g.shift++
  g.rows.unshift(Array.from({ length: W }, (_, c) => (c < rowLen(g, 0) ? Math.floor(rnd() * kinds) : -1)))
}

export const kindsLeft = (g: Grid): number[] => [...new Set(g.rows.flat().filter((k) => k >= 0))]
export const lowestRow = (g: Grid): number => g.rows.reduce((m, row, r) => (row.some((k) => k >= 0) ? r : m), -1)
