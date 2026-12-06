import { matches } from '../../core/tiles'
import { shuffle, type Rng, rng as defaultRng } from '../../core/rng'

/** A floor of w x h cells; -1 is empty. Lines may run through the free margin around the floor. */
export interface Floor { w: number; h: number; cells: number[] }

export const at = (f: Floor, x: number, y: number) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? -1 : f.cells[y * f.w + x])
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

/** A path from a to b through empty cells with at most two turns, as the list of its corner cells (margin cells have -1 / w / h coordinates). */
export function connect(f: Floor, a: [number, number], b: [number, number]): [number, number][] | null {
  const walk = (x: number, y: number, d: number, turns: number, pts: [number, number][]): [number, number][] | null => {
    let cx = x, cy = y
    for (;;) {
      cx += DIRS[d][0]; cy += DIRS[d][1]
      if (cx < -1 || cy < -1 || cx > f.w || cy > f.h) return null
      if (cx === b[0] && cy === b[1]) return [...pts, [cx, cy]]
      if (at(f, cx, cy) !== -1) return null
      if (turns < 2) {
        for (let nd = 0; nd < 4; nd++) {
          if ((DIRS[nd][0] !== 0) === (DIRS[d][0] !== 0)) continue // only perpendicular turns
          const r = walk(cx, cy, nd, turns + 1, [...pts, [cx, cy]])
          if (r) return r
        }
      }
    }
  }
  for (let d = 0; d < 4; d++) {
    const r = walk(a[0], a[1], d, 0, [a])
    if (r) return r
  }
  return null
}

export function canMatch(f: Floor, a: [number, number], b: [number, number], strict = false): [number, number][] | null {
  if (a[0] === b[0] && a[1] === b[1]) return null
  const ka = at(f, ...a), kb = at(f, ...b)
  if (ka < 0 || kb < 0 || !(strict ? ka === kb : matches(ka, kb))) return null
  return connect(f, a, b)
}

/** How many pairs can be taken now. */
export function countMoves(f: Floor): number {
  const pos: [number, number][] = []
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.cells[y * f.w + x] >= 0) pos.push([x, y])
  let n = 0
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) if (canMatch(f, pos[i], pos[j])) n++
  return n
}

export function findMove(f: Floor): [[number, number], [number, number]] | null {
  const pos: [number, number][] = []
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.cells[y * f.w + x] >= 0) pos.push([x, y])
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) if (canMatch(f, pos[i], pos[j])) return [pos[i], pos[j]]
  return null
}

export const left = (f: Floor) => f.cells.filter((c) => c >= 0).length

/** Put the given kinds on a w x h floor in random order. */
export function deal(w: number, h: number, kinds: number[], r: Rng = defaultRng): Floor {
  const cells = shuffle([...kinds], r)
  while (cells.length < w * h) cells.push(-1)
  return { w, h, cells }
}

/** Re-deal what is left until at least one move exists. */
export function reshuffle(f: Floor, r: Rng = defaultRng): void {
  const kinds = f.cells.filter((c) => c >= 0)
  for (let i = 0; i < 100; i++) {
    const d = deal(f.w, f.h, kinds, r)
    f.cells = d.cells
    if (findMove(f)) return
  }
}
