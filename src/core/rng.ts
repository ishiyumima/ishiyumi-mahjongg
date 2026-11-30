/** Small seeded generator (mulberry32). `?seed=1` in the URL makes every game repeatable. */
export type Rng = () => number

export function makeRng(seed?: number): Rng {
  let a = (seed ?? Math.floor(Math.random() * 2 ** 32)) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function urlSeed(): number | undefined {
  const s = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('seed')
  return s === null || s === '' || isNaN(Number(s)) ? undefined : Number(s)
}

/** The app-wide generator: seeded if the URL says so. */
export const rng: Rng = makeRng(urlSeed())

export function randInt(n: number, r: Rng = rng): number {
  return Math.floor(r() * n)
}

export function shuffle<T>(a: T[], r: Rng = rng): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1, r)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function pick<T>(a: readonly T[], r: Rng = rng): T {
  return a[randInt(a.length, r)]
}
