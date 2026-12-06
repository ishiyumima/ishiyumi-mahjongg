import { describe, expect, it } from 'vitest'
import { canSlide, findLines, JOKER, N } from './engine'

const empty = () => Array<number>(N * N).fill(-1)

describe('suberi', () => {
  it('finds a row of five and ignores four', () => {
    const c = empty()
    for (let i = 0; i < 5; i++) c[i] = 2
    expect(findLines(c).size).toBe(5)
    c[4] = -1
    expect(findLines(c).size).toBe(0)
  })
  it('finds diagonals', () => {
    const c = empty()
    for (let i = 0; i < 6; i++) c[i * N + i] = 1
    expect(findLines(c).size).toBe(6)
    const d = empty()
    for (let i = 0; i < 5; i++) d[i * N + (N - 1 - i)] = 3
    expect(findLines(d).size).toBe(5)
  })
  it('a joker completes a line, but jokers alone do not', () => {
    const c = empty()
    ;[4, 4, JOKER, 4, 4].forEach((k, i) => (c[N + i] = k))
    expect(findLines(c).size).toBe(5)
    const j = empty()
    for (let i = 0; i < 5; i++) j[i] = JOKER
    expect(findLines(j).size).toBe(0)
  })
  it('different colours do not line up', () => {
    const c = empty()
    ;[1, 1, 2, 1, 1].forEach((k, i) => (c[i] = k))
    expect(findLines(c).size).toBe(0)
  })
  it('slides only through free cells', () => {
    const c = empty()
    c[1] = c[N] = c[N + 1] = 5 // walls around cell 0 (and a tile at 0 is the mover)
    c[0] = 0
    expect(canSlide(c, 0, 40)).toBe(false)
    c[N + 1] = -1
    expect(canSlide(c, 0, 40)).toBe(false) // still boxed by 1 and N
    c[1] = -1
    expect(canSlide(c, 0, 40)).toBe(true)
  })
})

describe('countMoves', () => {
  it('counts slides that complete a line', async () => {
    const { countMoves } = await import('./engine')
    const c = Array(N * N).fill(-1)
    for (let i = 0; i < 4; i++) c[i] = 0 // four in a row ...
    c[N + 4] = 0 // ... one tile that can slide up to complete five
    expect(countMoves(c)).toBe(1)
  })
})
