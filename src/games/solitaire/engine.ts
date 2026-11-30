import { fullPairs, matches, pairsOf } from '../../core/tiles'
import { rng as defaultRng, shuffle, type Rng } from '../../core/rng'

/** A tile covers the 2 x 2 cells x..x+1, y..y+1 of layer l (a layout is 34 x 20 cells, 5 layers). */
export interface Spot { l: number; x: number; y: number }
export interface Tile extends Spot { id: number; kind: number; removed: boolean }

const key = (l: number, x: number, y: number) => l * 10000 + y * 100 + x

export class Board {
  tiles: Tile[]
  private at = new Map<number, Tile>()

  constructor(spots: Spot[], kinds: number[]) {
    this.tiles = spots.map((s, id) => ({ ...s, id, kind: kinds[id] ?? -1, removed: false }))
    for (const t of this.tiles) this.at.set(key(t.l, t.x, t.y), t)
  }

  /** Is some live tile at (l, x+dx, y+dy) for dy in the given range? */
  private blocked(l: number, x: number, dys: number[], y: number, dxs: number[]): boolean {
    for (const dx of dxs) for (const dy of dys) {
      const t = this.at.get(key(l, x + dx, y + dy))
      if (t && !t.removed) return true
    }
    return false
  }

  covered(t: Tile): boolean {
    return this.blocked(t.l + 1, t.x, [-1, 0, 1], t.y, [-1, 0, 1])
  }

  isFree(t: Tile): boolean {
    if (t.removed || this.covered(t)) return false
    const left = this.blocked(t.l, t.x, [-1, 0, 1], t.y, [-2])
    const right = this.blocked(t.l, t.x, [-1, 0, 1], t.y, [2])
    return !left || !right
  }

  live(): Tile[] { return this.tiles.filter((t) => !t.removed) }
  free(): Tile[] { return this.tiles.filter((t) => this.isFree(t)) }

  /** All matching pairs of free tiles. */
  moves(): [Tile, Tile][] {
    const f = this.free()
    const out: [Tile, Tile][] = []
    for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (matches(f[i].kind, f[j].kind)) out.push([f[i], f[j]])
    return out
  }

  remove(a: Tile, b: Tile) { a.removed = b.removed = true }
  restore(a: Tile, b: Tile) { a.removed = b.removed = false }

  /**
   * Fill the given tiles with kinds so the board can be cleared: remove two free tiles at a time
   * and give them one pair, so replaying the removals backwards is a solution. Returns false when stuck.
   */
  private deal(tiles: Tile[], pairs: [number, number][], r: Rng): boolean {
    for (const t of tiles) t.removed = false
    const left = new Set(tiles)
    // Only the dealt tiles take part; everything else stays as it is (removed tiles are already gone).
    const deck = shuffle([...pairs], r)
    const saved = new Map(this.tiles.map((t) => [t, t.removed]))
    for (const t of this.tiles) t.removed = !left.has(t)
    let ok = true
    while (left.size && ok) {
      const free = shuffle([...left].filter((t) => this.isFree(t)), r)
      if (free.length < 2) { ok = false; break }
      const [p, q] = deck.pop()!
      const [a, b] = r() < 0.5 ? [p, q] : [q, p]
      free[0].kind = a; free[1].kind = b
      free[0].removed = free[1].removed = true
      left.delete(free[0]); left.delete(free[1])
    }
    for (const [t, was] of saved) t.removed = was
    return ok
  }

  /** Deal kinds to every tile; layouts with fewer than 144 tiles use a random subset of the 72 pairs. */
  static generate(spots: Spot[], r: Rng = defaultRng): Board {
    const b = new Board(spots, [])
    const pairs = shuffle(fullPairs(), r).slice(0, spots.length / 2)
    for (let i = 0; i < 200; i++) if (b.deal(b.tiles, pairs, r)) return b
    throw new Error('no winnable deal found')
  }

  /** Winnable reshuffle of the tiles that are left. */
  shuffle(r: Rng = defaultRng): boolean {
    const live = this.live()
    const pairs = pairsOf(live.map((t) => t.kind))
    for (let i = 0; i < 200; i++) if (this.deal(live, pairs, r)) return true
    return false
  }
}
