import { describe, expect, it } from 'vitest'
import { tracked } from './tracked.svelte'

describe('tracked', () => {
  it('keeps the id of a tile that falls and drops the id of a removed one', () => {
    let cells = [0, -1, 1, -1, 2, -1] // one column of width 1... read as w = 1
    const t = tracked(() => cells, 1)
    const first = t.list.map((x) => x.id)
    cells = [-1, -1, 0, -1, 2, -1] // tile 1 removed, tile 0 fell two cells
    const next = t.list
    expect(next.find((x) => x.k === 0)).toMatchObject({ id: first[0], i: 2, born: false })
    expect(next.find((x) => x.k === 2)?.id).toBe(first[2])
    expect(next.some((x) => x.id === first[1])).toBe(false)
  })
})

describe('tracked swap', () => {
  it('follows a swap of equal neighbours exactly', () => {
    // one column of 3 (w = 1): A A B, the B swaps with the bottom A... here: swap cells 2 and 1 of [0,0,1]
    let cells = [0, 0, 1]
    const t = tracked(() => cells, 1)
    const [top, mid, bottom] = t.list.sort((a, b) => a.i - b.i).map((x) => x.id)
    t.swap(1, 2)
    cells = [0, 1, 0]
    const now = t.list
    expect(now.find((x) => x.id === bottom)).toMatchObject({ i: 1 }) // the tile from cell 2 went up to cell 1
    expect(now.find((x) => x.id === mid)).toMatchObject({ i: 2 })
    expect(now.find((x) => x.id === top)).toMatchObject({ i: 0 })
  })
})
