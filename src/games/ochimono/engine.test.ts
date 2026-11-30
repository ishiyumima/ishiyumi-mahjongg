import { describe, expect, it } from 'vitest'
import { findMatches, gravity, H, W } from './engine'

const empty = () => Array<number>(W * H).fill(-1)

describe('ochimono', () => {
  it('finds rows, columns and both diagonals of three', () => {
    const c = empty()
    ;[0, 1, 2].forEach((i) => (c[(H - 1) * W + i] = 1)) // row
    ;[0, 1, 2].forEach((i) => (c[(H - 1 - i) * W + 5] = 2)) // column
    ;[0, 1, 2].forEach((i) => (c[(5 + i) * W + i] = 3)) // diagonal down-right
    ;[0, 1, 2].forEach((i) => (c[(5 + i) * W + (5 - i)] = 4)) // diagonal down-left
    expect(findMatches(c).size).toBe(12)
  })
  it('two in a row do nothing, a run of four is all removed', () => {
    const c = empty()
    c[0] = c[1] = 1
    expect(findMatches(c).size).toBe(0)
    c[2] = c[3] = 1
    expect(findMatches(c).size).toBe(4)
  })
  it('gravity drops tiles and reports movement', () => {
    const c = empty()
    c[0] = 5
    expect(gravity(c)).toBe(true)
    expect(c[(H - 1) * W]).toBe(5)
    expect(gravity(c)).toBe(false)
  })
})
