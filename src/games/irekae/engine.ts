export const N = 8

/** Row-major N x N board of kinds 0..kinds-1, -1 only while a step is being resolved. */
export type Cells = number[]

/** Cells that belong to a row or column run of three or more equal tiles. */
export function findLines(cells: Cells): Set<number> {
  const hit = new Set<number>()
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = cells[y * N + x]
      if (k < 0 || (x - dx >= 0 && y - dy >= 0 && cells[(y - dy) * N + x - dx] === k)) continue
      const run: number[] = []
      for (let cx = x, cy = y; cx < N && cy < N && cells[cy * N + cx] === k; cx += dx, cy += dy) run.push(cy * N + cx)
      if (run.length >= 3) run.forEach((i) => hit.add(i))
    }
  }
  return hit
}

export const adjacent = (a: number, b: number) => {
  const dx = Math.abs((a % N) - (b % N)), dy = Math.abs(Math.floor(a / N) - Math.floor(b / N))
  return dx + dy === 1
}

/** Would swapping a and b create a line? */
export function swapWorks(cells: Cells, a: number, b: number): boolean {
  const c = [...cells]
  ;[c[a], c[b]] = [c[b], c[a]]
  return findLines(c).size > 0
}

/** How many swaps would make a line. */
export function countMoves(cells: Cells): number {
  let n = 0
  for (let i = 0; i < N * N; i++) {
    if (i % N < N - 1 && swapWorks(cells, i, i + 1)) n++
    if (i < N * (N - 1) && swapWorks(cells, i, i + N)) n++
  }
  return n
}

export function findMove(cells: Cells): [number, number] | null {
  for (let i = 0; i < N * N; i++) {
    if (i % N < N - 1 && swapWorks(cells, i, i + 1)) return [i, i + 1]
    if (i < N * (N - 1) && swapWorks(cells, i, i + N)) return [i, i + N]
  }
  return null
}

/** Let the tiles fall down into the gaps (the empty cells end up on top). */
export function fall(cells: Cells): void {
  for (let x = 0; x < N; x++) {
    let write = N - 1
    for (let y = N - 1; y >= 0; y--) {
      const k = cells[y * N + x]
      if (k < 0) continue
      cells[write * N + x] = k
      if (write !== y) cells[y * N + x] = -1
      write--
    }
  }
}

/** Fill the empty cells (at the top of their columns) with new random tiles. */
export function fillTop(cells: Cells, kinds: number, rnd: () => number): void {
  for (let i = 0; i < cells.length; i++) if (cells[i] < 0) cells[i] = Math.floor(rnd() * kinds)
}

/** Let tiles fall and fill the gaps from above with new random tiles. */
export function refill(cells: Cells, kinds: number, rnd: () => number): void {
  fall(cells)
  fillTop(cells, kinds, rnd)
}

/** A fresh board with no ready-made line and at least one possible move. */
export function newBoard(kinds: number, rnd: () => number): Cells {
  for (;;) {
    const c: Cells = []
    for (let i = 0; i < N * N; i++) {
      let k: number
      do {
        k = Math.floor(rnd() * kinds)
        c[i] = k
      } while ((i % N >= 2 && c[i - 1] === k && c[i - 2] === k) || (i >= 2 * N && c[i - N] === k && c[i - 2 * N] === k))
    }
    if (findMove(c)) return c
  }
}

export const points = (n: number, chain: number) => 10 * n * (chain + 1)
