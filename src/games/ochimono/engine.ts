export const W = 6
export const H = 13
export const KINDS = 6

/** Row-major W x H board, row 0 on top, -1 empty. */
export type Cells = number[]

/** Cells that belong to a run of three or more equal tiles in a row, column or diagonal. */
export function findMatches(cells: Cells): Set<number> {
  const hit = new Set<number>()
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = cells[y * W + x]
    if (k < 0) continue
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const px = x - dx, py = y - dy
      if (px >= 0 && px < W && py >= 0 && py < H && cells[py * W + px] === k) continue // not the start of the run
      const run: number[] = []
      for (let cx = x, cy = y; cx >= 0 && cx < W && cy >= 0 && cy < H && cells[cy * W + cx] === k; cx += dx, cy += dy) run.push(cy * W + cx)
      if (run.length >= 3) run.forEach((i) => hit.add(i))
    }
  }
  return hit
}

/** Let everything fall down. Returns true if anything moved. */
export function gravity(cells: Cells): boolean {
  let moved = false
  for (let x = 0; x < W; x++) {
    let write = H - 1
    for (let y = H - 1; y >= 0; y--) {
      const k = cells[y * W + x]
      if (k < 0) continue
      if (write !== y) { cells[write * W + x] = k; cells[y * W + x] = -1; moved = true }
      write--
    }
  }
  return moved
}

/** Score of one removal step: bigger runs and deeper chain reactions pay more (chain 0 = the first step). */
export const points = (n: number, chain: number) => 10 * n * (n - 2) * 2 ** chain
