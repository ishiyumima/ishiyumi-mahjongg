import { beforeEach, describe, expect, it, vi } from 'vitest'

// the module keeps its results in memory for the visit; load it fresh for each test
async function fresh() {
  vi.resetModules()
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} })
  return import('./records')
}

describe('top 10', () => {
  beforeEach(() => vi.unstubAllGlobals())

  it('sorts times ascending and scores descending', async () => {
    const r = await fresh()
    for (const t of [50, 30, 40]) r.submit('t', t, 'time')
    for (const s of [100, 300, 200]) r.submit('s', s, 'score')
    expect(r.top('t').map((e) => e.v)).toEqual([30, 40, 50])
    expect(r.top('s').map((e) => e.v)).toEqual([300, 200, 100])
  })
  it('returns the place, 1 for a new record', async () => {
    const r = await fresh()
    expect(r.submit('t', 50, 'time')).toBe(1)
    expect(r.submit('t', 60, 'time')).toBe(2)
    expect(r.submit('t', 40, 'time')).toBe(1)
    expect(r.rankNote(1)).toContain('record')
    expect(r.rankNote(3)).toContain('place 3')
    expect(r.rankNote(0)).toBe('')
  })
  it('keeps ten entries and rejects results that do not make it', async () => {
    const r = await fresh()
    for (let i = 1; i <= 12; i++) r.submit('s', i * 10, 'score')
    expect(r.top('s')).toHaveLength(10)
    expect(r.top('s')[9].v).toBe(30)
    expect(r.submit('s', 5, 'score')).toBe(0)
    expect(r.best('s')).toBe(120)
  })
  it('an equal result goes behind the existing one', async () => {
    const r = await fresh()
    r.submit('t', 30, 'time')
    expect(r.submit('t', 30, 'time')).toBe(2)
  })
})
