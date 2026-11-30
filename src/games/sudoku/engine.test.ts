import { describe, expect, it } from 'vitest'
import { makeRng } from '../../core/rng'
import { conflicts, generate, solve, SPEC6, SPEC9 } from './engine'

describe('sudoku', () => {
  it('6x6 puzzle has one solution and keeps the givens', () => {
    const { puzzle, solution } = generate(SPEC6, 14, makeRng(1))
    expect(solve(puzzle, SPEC6, 2)).toBe(1)
    expect(puzzle.every((v, i) => !v || v === solution[i])).toBe(true)
    expect(conflicts(solution, SPEC6).size).toBe(0)
  })
  it('9x9 puzzles are unique at several clue counts', () => {
    for (const clues of [40, 32, 27]) {
      const { puzzle, solution } = generate(SPEC9, clues, makeRng(clues))
      expect(solve(puzzle, SPEC9, 2)).toBe(1)
      expect(puzzle.filter(Boolean).length).toBeLessThanOrEqual(clues + 3)
      expect(conflicts(solution, SPEC9).size).toBe(0)
    }
  })
  it('finds conflicts', () => {
    const g = Array(36).fill(0); g[0] = 1; g[5] = 1
    expect([...conflicts(g, SPEC6)].sort()).toEqual([0, 5])
  })
})
