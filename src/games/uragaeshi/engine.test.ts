import { describe, expect, it } from 'vitest'
import { makeRng } from '../../core/rng'
import { scramble, solved, tap } from './engine'

describe('uragaeshi', () => {
  it('a tap turns the tile and its neighbours, c taps undo it', () => {
    const c = Array(9).fill(0)
    tap(c, 3, 2, 0)
    expect(c).toEqual([1, 1, 0, 1, 0, 0, 0, 0, 0])
    tap(c, 3, 2, 0)
    expect(solved(c)).toBe(true)
  })
  it('scrambles into an unsolved board', () => {
    expect(solved(scramble(4, 3, 6, makeRng(2)))).toBe(false)
  })
})
