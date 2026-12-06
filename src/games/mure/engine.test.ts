import { describe, expect, it } from 'vitest'
import { clear, group, hasMoves, type Grid } from './engine'

const grid = (rows: string[]): Grid => ({ w: rows[0].length, h: rows.length, cells: rows.join('').split('').map((c) => (c === '.' ? -1 : Number(c))) })
const show = (g: Grid) => Array.from({ length: g.h }, (_, y) => g.cells.slice(y * g.w, (y + 1) * g.w).map((c) => (c < 0 ? '.' : c)).join(''))

describe('mure', () => {
  it('single tiles cannot be removed', () => {
    const g = grid(['01', '10'])
    expect(clear(g, 0, 0)).toBe(0)
    expect(hasMoves(g)).toBe(false)
  })
  it('removes a group, tiles fall, empty columns close', () => {
    const g = grid(['101', '001', '121'])
    expect(group(g, 0, 1)).toHaveLength(3) // the 0s
    expect(clear(g, 0, 1)).toBe(3)
    expect(show(g)).toEqual(['..1', '1.1', '121'])
  })
  it('slides columns to the left', () => {
    const g = grid(['0.1', '0.1'])
    clear(g, 0, 0)
    expect(show(g)).toEqual(['1..', '1..'])
  })
})

describe('mure ids', () => {
  it('moves the ids like the cells', () => {
    const g = { w: 3, h: 3, cells: [0, 1, 2, 0, 1, 2, 1, 2, 0] }
    const ids = g.cells.map((_, i) => i)
    expect(clear(g, 0, 0, ids)).toBe(2) // the two 0s in column 0
    // every remaining tile still shows the kind it had under its id
    ids.forEach((id, i) => { if (id >= 0) expect(g.cells[i]).toBe([0, 1, 2, 0, 1, 2, 1, 2, 0][id]) })
    expect(ids.filter((id) => id >= 0).length).toBe(7)
  })
})
