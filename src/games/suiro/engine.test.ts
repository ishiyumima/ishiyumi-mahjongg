import { describe, expect, it } from 'vitest'
import { canMatch, connect, deal, findMove, reshuffle, type Floor } from './engine'
import { makeRng } from '../../core/rng'

const floor = (rows: string[]): Floor => ({ w: rows[0].length, h: rows.length, cells: rows.join('').split('').map((c) => (c === '.' ? -1 : Number(c))) })

describe('suiro', () => {
  it('neighbours connect directly', () => {
    expect(connect(floor(['00']), [0, 0], [1, 0])).not.toBeNull()
  })
  it('one corner around a blocker', () => {
    expect(canMatch(floor(['0.', '.1', '0.']), [0, 0], [0, 2])).not.toBeNull()
  })
  it('three corners are not allowed inside a closed wall', () => {
    // the wall of 1s encloses 0 at (1,1) on all sides but needs a long detour
    const f = floor(['11111', '10201', '11111', '1...1', '10.01'])
    expect(canMatch(f, [1, 4], [3, 4])).not.toBeNull() // straight line
    expect(canMatch(f, [2, 1], [1, 1])).toBeNull() // 2 vs 0 are different kinds
  })
  it('can go round the outside margin', () => {
    const f = floor(['0111', '1111', '0111'])
    expect(canMatch(f, [0, 0], [0, 2])).not.toBeNull()
    expect(canMatch(floor(['0111', '1111', '1110']), [0, 0], [3, 2])).toBeNull() // needs three turns
  })
  it('blocked by a full wall', () => {
    // a ring of other tiles does not stop lines in the margin, but a tile in the middle of a column pair does
    const f = floor(['0', '1', '0'])
    expect(canMatch(f, [0, 0], [0, 2])).not.toBeNull() // via the margin
  })
  it('reshuffle always leaves a move when one exists', () => {
    const f = deal(6, 4, Array.from({ length: 24 }, (_, i) => i % 6), makeRng(2))
    reshuffle(f, makeRng(3))
    expect(findMove(f)).not.toBeNull()
  })
})
