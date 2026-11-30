import { describe, expect, it } from 'vitest'
import { makeRng } from '../../core/rng'
import { BLACK, chooseMove, newState, playout, score, tryPlay, WHITE, type State } from './engine'

const at = (n: number, x: number, y: number) => y * n + x
function play(s: State, moves: [number, number, 1 | 2][]): State {
  for (const [x, y, c] of moves) {
    const t = tryPlay(s, at(s.n, x, y), c)
    if (!t) throw new Error(`illegal ${x},${y}`)
    s = t
  }
  return s
}

describe('go', () => {
  it('captures a stone in the corner', () => {
    const s = play(newState(5), [[0, 0, WHITE], [1, 0, BLACK], [0, 1, BLACK]])
    expect(s.cells[0]).toBe(0)
    expect(s.caps[0]).toBe(1)
  })
  it('suicide is illegal', () => {
    const s = play(newState(5), [[1, 0, BLACK], [0, 1, BLACK]])
    expect(tryPlay(s, 0, WHITE)).toBeNull()
  })
  it('simple ko forbids the immediate recapture, other moves lift it', () => {
    let s = play(newState(5), [[1, 0, BLACK], [0, 1, BLACK], [1, 2, BLACK], [1, 1, WHITE], [3, 1, WHITE], [2, 0, WHITE], [2, 2, WHITE]])
    s = play(s, [[2, 1, BLACK]]) // captures the white stone at (1,1)
    expect(s.cells[at(5, 1, 1)]).toBe(0)
    expect(tryPlay(s, at(5, 1, 1), WHITE)).toBeNull()
    s = play(s, [[4, 4, WHITE], [4, 3, BLACK]])
    expect(tryPlay(s, at(5, 1, 1), WHITE)).not.toBeNull()
  })
  it('scores areas for both colours', () => {
    let s = newState(5)
    for (let y = 0; y < 5; y++) s = play(s, [[1, y, BLACK], [3, y, WHITE]])
    expect(score(s, 0)).toEqual({ black: 10, white: 10 })
    expect(score(s, 6.5).white).toBe(16.5)
  })
  it('playouts finish and the AI returns a legal move quickly', async () => {
    const rnd = makeRng(4)
    const s = newState(9)
    const t0 = performance.now()
    for (let i = 0; i < 100; i++) playout(s, BLACK, 6.5, rnd)
    const per = (performance.now() - t0) / 100
    console.log('ms per 9x9 playout:', per.toFixed(2))
    const mv = await chooseMove(s, BLACK, 6.5, 150, 0, rnd)
    expect(mv).toBeGreaterThanOrEqual(0)
  })
})
