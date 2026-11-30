import { describe, expect, it } from 'vitest'
import { makeRng } from '../../core/rng'
import { adjacent, findLines, findMove, N, newBoard, refill, swapWorks } from './engine'

const board = (rows: string[]) => rows.join('').split('').map(Number)

describe('irekae', () => {
  it('finds rows and columns of three', () => {
    const c = Array<number>(N * N).fill(-1)
    c[0] = c[1] = c[2] = 1
    c[N] = c[2 * N] = c[3 * N] = 2
    expect(findLines(c).size).toBe(6)
  })
  it('a swap must make a line', () => {
    const c = Array.from({ length: N * N }, (_, i) => (i % 3) + 3 * (Math.floor(i / N) % 2)) // no lines
    expect(findLines(c).size).toBe(0)
    c[0] = c[1] = 1; c[N + 2] = 1 // 1 1 . / . . 1 : swapping (2) with (N+2) puts a 1 in row 0
    expect(swapWorks(c, 2, N + 2)).toBe(true)
    expect(swapWorks(c, 5, 6)).toBe(false)
  })
  it('adjacency', () => {
    expect(adjacent(0, 1)).toBe(true)
    expect(adjacent(0, N)).toBe(true)
    expect(adjacent(N - 1, N)).toBe(false) // end of a row and start of the next
    expect(adjacent(0, N + 1)).toBe(false)
  })
  it('new boards have no line and a move; refill fills every gap', () => {
    for (const kinds of [6, 7]) {
      const rnd = makeRng(kinds)
      const c = newBoard(kinds, rnd)
      expect(findLines(c).size).toBe(0)
      expect(findMove(c)).not.toBeNull()
      c[10] = c[3] = -1
      refill(c, kinds, rnd)
      expect(c.every((k) => k >= 0 && k < kinds)).toBe(true)
    }
  })
})
