/** Samegame grid: rows top to bottom, -1 empty. */
export interface Grid { w: number; h: number; cells: number[] }

export const get = (g: Grid, x: number, y: number) => (x < 0 || y < 0 || x >= g.w || y >= g.h ? -1 : g.cells[y * g.w + x])

export function deal(w: number, h: number, colors: number, rnd: () => number): Grid {
  return { w, h, cells: Array.from({ length: w * h }, () => Math.floor(rnd() * colors)) }
}

/** Indices of the connected same-kind group at (x, y). */
export function group(g: Grid, x: number, y: number): number[] {
  const k = get(g, x, y)
  if (k < 0) return []
  const seen = new Set<number>([y * g.w + x])
  const stack = [[x, y]]
  while (stack.length) {
    const [cx, cy] = stack.pop()!
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy
      const i = ny * g.w + nx
      if (get(g, nx, ny) === k && !seen.has(i)) { seen.add(i); stack.push([nx, ny]) }
    }
  }
  return [...seen]
}

/** Remove a group (two or more), let tiles fall, slide columns left. Returns the number removed, 0 if refused.
 * ids: an optional array of tile identities (one per cell, -1 empty) that moves exactly like the cells, so the view can animate each tile. */
export function clear(g: Grid, x: number, y: number, ids?: number[]): number {
  const grp = group(g, x, y)
  if (grp.length < 2) return 0
  for (const i of grp) { g.cells[i] = -1; if (ids) ids[i] = -1 }
  const cols: [number, number][][] = []
  for (let cx = 0; cx < g.w; cx++) {
    const col: [number, number][] = []
    for (let cy = g.h - 1; cy >= 0; cy--) if (g.cells[cy * g.w + cx] >= 0) col.push([g.cells[cy * g.w + cx], ids?.[cy * g.w + cx] ?? -1])
    if (col.length) cols.push(col)
  }
  g.cells.fill(-1); ids?.fill(-1)
  cols.forEach((col, cx) => col.forEach(([k, id], i) => { g.cells[(g.h - 1 - i) * g.w + cx] = k; if (ids) ids[(g.h - 1 - i) * g.w + cx] = id }))
  return grp.length
}

/** How many groups of two or more can be taken now. */
export function moves(g: Grid): number {
  const seen = new Set<number>()
  let n = 0
  for (let i = 0; i < g.cells.length; i++) {
    if (seen.has(i) || g.cells[i] < 0) continue
    const grp = group(g, i % g.w, Math.floor(i / g.w))
    grp.forEach((j) => seen.add(j))
    if (grp.length > 1) n++
  }
  return n
}

export function hasMoves(g: Grid): boolean {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const k = get(g, x, y)
    if (k >= 0 && (get(g, x + 1, y) === k || get(g, x, y + 1) === k)) return true
  }
  return false
}

export const remaining = (g: Grid) => g.cells.filter((c) => c >= 0).length
export const points = (n: number) => (n - 1) * (n - 1)
