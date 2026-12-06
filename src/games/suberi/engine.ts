export const N = 9
export const JOKER = 7 // sprite index of the "?" tile; kinds 0-6 are the colours
export const KINDS = 7
export const MIN_LINE = 5

/** Row-major N x N board, -1 empty. */
export type Cells = number[]

const LINES: number[][] = (() => {
  const out: number[][] = []
  for (let i = 0; i < N; i++) {
    out.push(Array.from({ length: N }, (_, j) => i * N + j), Array.from({ length: N }, (_, j) => j * N + i))
  }
  for (let d = -(N - MIN_LINE); d <= N - MIN_LINE; d++) {
    const down: number[] = [], up: number[] = []
    for (let i = 0; i < N; i++) {
      const j = i + d
      if (j >= 0 && j < N) { down.push(i * N + j); up.push(i * N + (N - 1 - j)) }
    }
    out.push(down, up)
  }
  return out
})()

/**
 * Cells that are part of a line of five or more equal tiles (a joker stands for any tile).
 * shortcut: a joker between two different colours counts for both runs; fine for play, upgrade if scoring needs exactness.
 */
export function findLines(cells: Cells): Set<number> {
  const hit = new Set<number>()
  for (const line of LINES) {
    for (let s = 0; s + MIN_LINE <= line.length; s++) {
      let base = -1, e = s
      while (e < line.length) {
        const k = cells[line[e]]
        if (k < 0) break
        if (k !== JOKER) { if (base >= 0 && k !== base) break; base = k }
        e++
      }
      if (e - s >= MIN_LINE && base >= 0) for (let i = s; i < e; i++) hit.add(line[i])
    }
  }
  return hit
}

/** Can a tile slide from a to b through empty cells (up, down, left, right)? */
export function canSlide(cells: Cells, a: number, b: number): boolean {
  if (cells[b] >= 0) return false
  const seen = new Set([a])
  const q = [a]
  while (q.length) {
    const c = q.pop()!
    if (c === b) return true
    const x = c % N, y = Math.floor(c / N)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, n = ny * N + nx
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || cells[n] >= 0 || seen.has(n)) continue
      seen.add(n); q.push(n)
    }
  }
  return false
}

export const points = (n: number) => 10 * (n - MIN_LINE + 1) * (n - MIN_LINE + 1)

/** Slides that complete a line right now (tile, target cell); only these score, all other slides are free. */
export function countMoves(cells: Cells): number {
  let n = 0
  for (let a = 0; a < cells.length; a++) {
    if (cells[a] < 0) continue
    const seen = new Set([a]), q = [a]
    while (q.length) {
      const c = q.pop()!
      const x = c % N, y = Math.floor(c / N)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, m = ny * N + nx
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || cells[m] >= 0 || seen.has(m)) continue
        seen.add(m); q.push(m)
        const t = [...cells]; t[m] = t[a]; t[a] = -1
        if (findLines(t).size) n++
      }
    }
  }
  return n
}
