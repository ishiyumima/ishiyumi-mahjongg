import { randInt, rng as defaultRng, type Rng } from '../../core/rng'

/** n x n board, row-major; each cell holds a colour 0..c-1. */
export type Cells = number[]

/** A tap turns the tile and its four neighbours to the next colour (the last colour wraps round to the first). */
export function tap(cells: Cells, n: number, c: number, i: number): void {
  const x = i % n, y = Math.floor(i / n)
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy
    if (nx >= 0 && ny >= 0 && nx < n && ny < n) cells[ny * n + nx] = (cells[ny * n + nx] + 1) % c
  }
}

export const solved = (cells: Cells) => cells.every((k) => k === cells[0])

/** A puzzle made by random taps on an even board, so it can always be solved (tapping a cell c times undoes it). */
export function scramble(n: number, c: number, taps: number, r: Rng = defaultRng): Cells {
  for (;;) {
    const cells = Array(n * n).fill(0)
    for (let t = 0; t < taps; t++) tap(cells, n, c, randInt(n * n, r))
    if (!solved(cells)) return cells
  }
}
