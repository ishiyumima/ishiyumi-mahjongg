import { describe, expect, it } from 'vitest'
import cat from '../content/cat.json'
import { makeRng } from '../core/rng'
import { catFriend, plan } from './cat'

describe('cat', () => {
  it('visits only players called yumi, mara or puky, in any case', () => {
    for (const n of ['Yumi', 'MARA', ' mara ', 'yUmI', 'Puky', 'PUKY']) expect(catFriend(n)).toBe(true)
    for (const n of ['Player', 'Maria', '', 'yumi2']) expect(catFriend(n)).toBe(false)
  })
  it('every planned step uses a real animation and valid frames; visits cross the screen', () => {
    for (let seed = 1; seed < 80; seed++) {
      const p = plan(makeRng(seed), 1200, 228)
      let x = p.startX
      for (const s of p.steps) {
        const a = (cat.anims as Record<string, { frames: number }>)[s.anim]
        expect(a, s.anim).toBeTruthy()
        expect(s.seq.every((f) => f >= 0 && f < a.frames)).toBe(true)
        expect(s.ms).toBeGreaterThan(0)
        x += p.dir * (s.speed * s.ms) / 1000
      }
      expect(p.dir > 0 ? x >= 1200 : x <= 0).toBe(true) // ends off the far edge
    }
  })
})
