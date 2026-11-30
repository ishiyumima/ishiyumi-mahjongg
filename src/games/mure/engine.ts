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

/** Remove a group (two or more), let tiles fall, slide columns left. Returns the number removed, 0 if refused. */
export function clear(g: Grid, x: number, y: number): number {
  const grp = group(g, x, y)
  if (grp.length < 2) return 0
  for (const i of grp) g.cells[i] = -1
  const cols: number[][] = []
  for (let cx = 0; cx < g.w; cx++) {
    const col: number[] = []
    for (let cy = g.h - 1; cy >= 0; cy--) if (g.cells[cy * g.w + cx] >= 0) col.push(g.cells[cy * g.w + cx])
    if (col.length) cols.push(col)
  }
  g.cells.fill(-1)
  cols.forEach((col, cx) => col.forEach((k, i) => (g.cells[(g.h - 1 - i) * g.w + cx] = k)))
  return grp.length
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
