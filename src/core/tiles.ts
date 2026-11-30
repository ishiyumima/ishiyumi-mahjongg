/**
 * Tile kinds are the cell indices of a 9 x 5 tile sheet (row * 9 + col):
 *   0-26  dots, bamboo, characters (3 rows of 9)   4 copies each
 *   27-30 seasons                                  1 copy each, match each other
 *   31-34 winds                                    4 copies each
 *   36-39 flowers                                  1 copy each, match each other
 *   40-42 dragons                                  4 copies each
 */
export const SEASONS = [27, 28, 29, 30]
export const FLOWERS = [36, 37, 38, 39]
export const WINDS = [31, 32, 33, 34]
export const DRAGONS = [40, 41, 42]
export const SUITS = Array.from({ length: 27 }, (_, i) => i)
/** The 34 kinds of which a set has four copies. */
export const FOUR_OF = [...SUITS, ...WINDS, ...DRAGONS]

export const isSeason = (k: number) => k >= 27 && k <= 30
export const isFlower = (k: number) => k >= 36 && k <= 39

/** Two tiles match if they are identical, or both seasons, or both flowers. */
export function matches(a: number, b: number): boolean {
  return a === b || (isSeason(a) && isSeason(b)) || (isFlower(a) && isFlower(b))
}

/** Matching class: tiles of one class are interchangeable partners. */
export function classOf(k: number): number {
  return isSeason(k) ? 27 : isFlower(k) ? 36 : k
}

/** The 72 pairs of a full 144-tile set. */
export function fullPairs(): [number, number][] {
  const out: [number, number][] = []
  for (const k of FOUR_OF) out.push([k, k], [k, k])
  out.push([27, 28], [29, 30], [36, 37], [38, 39])
  return out
}

/** Pairs made from the kinds on the table (for a winnable reshuffle). Every class has an even count. */
export function pairsOf(kinds: number[]): [number, number][] {
  const byClass = new Map<number, number[]>()
  for (const k of kinds) {
    const c = classOf(k)
    byClass.set(c, [...(byClass.get(c) ?? []), k])
  }
  const out: [number, number][] = []
  for (const list of byClass.values()) for (let i = 0; i + 1 < list.length; i += 2) out.push([list[i], list[i + 1]])
  return out
}

/** Points of a pair in PointMatch: rank for suits, 10 for honours, 15 for seasons and flowers. */
export function tileValue(k: number): number {
  if (k < 27) return (k % 9) + 1
  return isSeason(k) || isFlower(k) ? 15 : 10
}
