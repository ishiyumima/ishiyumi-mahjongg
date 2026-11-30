import { describe, expect, it } from 'vitest'
import { addRow, centre, cluster, get, loose, neighbors, newGrid, rowLen, snap, W } from './engine'

describe('yumi', () => {
  it('rows alternate in length and neighbours are symmetric', () => {
    const g = newGrid()
    expect(rowLen(g, 0)).toBe(W)
    expect(rowLen(g, 1)).toBe(W - 1)
    for (let r = 0; r < 6; r++) for (let c = 0; c < rowLen(g, r); c++) {
      for (const [y, x] of neighbors(g, r, c)) expect(neighbors(g, y, x).some(([a, b]) => a === r && b === c)).toBe(true)
    }
  })
  it('cluster follows equal neighbours across rows', () => {
    const g = newGrid()
    g.rows[0][2] = g.rows[0][3] = 1
    g.rows[1][2] = 1 // short row: cell 2 touches row 0 cells 2 and 3
    g.rows[1][5] = 1
    expect(cluster(g, 0, 2)).toHaveLength(3)
  })
  it('tiles cut off from the ceiling are loose', () => {
    const g = newGrid()
    g.rows[0][0] = 1; g.rows[1][0] = 2; g.rows[3][5] = 3
    expect(loose(g)).toEqual([[3, 5]])
  })
  it('snap picks the empty cell nearest the shot, next to tiles', () => {
    const g = newGrid()
    g.rows[0][4] = 1
    const p = centre(g, 1, 4, 40)
    expect(snap(g, p.x, p.y, 40)).toEqual([1, 4])
    expect(snap(g, 5, 5, 40)![0]).toBe(0) // empty board corner: the ceiling row
  })
  it('a new row keeps the zig-zag and moves old rows down', () => {
    const g = newGrid()
    g.rows[0][0] = 7
    addRow(g, 4, () => 0.5)
    expect(get(g, 1, 0)).toBe(7)
    expect(rowLen(g, 0)).toBe(W - 1)
    expect(rowLen(g, 1)).toBe(W)
    expect(g.rows[0].filter((k) => k >= 0)).toHaveLength(W - 1)
  })
})
