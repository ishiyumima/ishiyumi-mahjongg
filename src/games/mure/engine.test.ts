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
