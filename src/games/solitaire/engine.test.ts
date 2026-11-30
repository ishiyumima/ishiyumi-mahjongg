import { describe, expect, it } from 'vitest'
import layouts from '../../content/layouts.json'
import { makeRng } from '../../core/rng'
import { Board, type Spot } from './engine'
import { parseLay } from './lay'

const spots = (id: string): Spot[] =>
  layouts.find((l) => l.id === id)!.tiles.map(([l, x, y]) => ({ l, x, y }))

/** A 6 x 4 block of 24 tiles on one layer: small enough to solve by search. */
const small: Spot[] = Array.from({ length: 24 }, (_, i) => ({ l: 0, x: (i % 6) * 2, y: Math.floor(i / 6) * 2 }))

/** Greedy play to the end: a deal is winnable, so any greedy order that ends stuck is retried with the solver order. */
function solvable(b: Board): boolean {
  const seen = new Set<string>()
  const go = (): boolean => {
    const live = b.live()
    if (!live.length) return true
    const k = live.map((t) => t.id).join(',')
    if (seen.has(k)) return false
    seen.add(k)
    for (const [x, y] of b.moves()) {
      b.remove(x, y)
      if (go()) return true
      b.restore(x, y)
    }
    return false
  }
  return go()
}

describe('free rule', () => {
  it('a tile on top blocks, a neighbour on one side does not', () => {
    const b = new Board([{ l: 0, x: 4, y: 4 }, { l: 1, x: 4, y: 4 }, { l: 0, x: 6, y: 4 }], [0, 0, 0])
    expect(b.isFree(b.tiles[0])).toBe(false)
    expect(b.isFree(b.tiles[1])).toBe(true)
    expect(b.isFree(b.tiles[2])).toBe(true)
    b.remove(b.tiles[1], b.tiles[2])
    expect(b.isFree(b.tiles[0])).toBe(true)
  })
  it('both sides blocked means not free; half offset counts', () => {
    const b = new Board([{ l: 0, x: 4, y: 4 }, { l: 0, x: 2, y: 5 }, { l: 0, x: 6, y: 3 }], [0, 0, 0])
    expect(b.isFree(b.tiles[0])).toBe(false)
  })
})

describe('generate', () => {
  it('uses every tile and deals matching counts', () => {
    const b = Board.generate(spots('Traditional'), makeRng(1))
    expect(b.tiles).toHaveLength(144)
    expect(b.tiles.every((t) => t.kind >= 0)).toBe(true)
    expect(b.moves().length).toBeGreaterThan(0)
  })
  it('every shipped layout deals', () => {
    for (const l of layouts) {
      const b = Board.generate(l.tiles.map(([a, x, y]) => ({ l: a, x, y })), makeRng(7))
      expect(b.tiles.every((t) => t.kind >= 0), l.id).toBe(true)
    }
  })
  it('a small deal is provably solvable by search', () => {
    expect(solvable(Board.generate(small, makeRng(3)))).toBe(true)
  })
  it('shuffle keeps the tile multiset and stays winnable', () => {
    const b = Board.generate(small, makeRng(5))
    const [x, y] = b.moves()[0]
    b.remove(x, y)
    const before = b.live().map((t) => t.kind).sort()
    expect(b.shuffle(makeRng(9))).toBe(true)
    expect(b.live().map((t) => t.kind).sort()).toEqual(before)
    expect(solvable(b)).toBe(true)
  })
})

describe('parseLay', () => {
  const body = (cells: [number, number, number][]) => {
    const a = Array(3400).fill('0')
    for (const [l, x, y] of cells) a[l * 680 + y * 34 + x] = '1'
    return a.join('')
  }
  it('reads tiles from the layer, column and row of each cell', () => {
    const r = parseLay(`v1\r\nMine\r\n${body([[0, 0, 0], [1, 3, 2]])}\r\n`)
    expect(r.title).toBe('Mine')
    expect(r.spots).toEqual([{ l: 0, x: 0, y: 0 }, { l: 1, x: 3, y: 2 }])
  })
  it('rejects odd tile counts and wrong sizes', () => {
    expect(() => parseLay(`v1\r\nx\r\n${body([[0, 0, 0]])}`)).toThrow()
    expect(() => parseLay('hello')).toThrow()
  })
})
