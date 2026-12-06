export interface Tracked { id: number; i: number; k: number; born: boolean }

/**
 * Gives every tile of a board an identity that survives a move, so SmallTile can slide to its new place
 * and a removed tile can shrink away. The games only change plain cell numbers; tiles are matched afterwards:
 * first column by column (the tiles of a column keep their order, so a tile that falls keeps its id and a tile that "stays" is only
 * the one that really did), then what is left by the nearest unused tile of the same kind from before, else it is new.
 */
export function tracked(cells: () => number[], w: number): { readonly list: Tracked[]; swap: (a: number, b: number) => void } {
  let prev: Tracked[] = [], nextId = 1
  const list = $derived.by(() => {
    const now = cells()
    const out: Tracked[] = [], used = new Set<number>(), taken = new Set<number>()
    for (let c = 0; c < w; c++) {
      // longest common run of kinds, counted from the bottom: tiles fall down, so the bottom ones stay together
      const o = prev.filter((t) => t.i % w === c).sort((p, q) => q.i - p.i)
      const n: number[] = []
      for (let i = now.length - w + c; i >= 0; i -= w) if (now[i] >= 0) n.push(i)
      const dp = Array.from({ length: o.length + 1 }, () => new Array<number>(n.length + 1).fill(0))
      for (let x = o.length - 1; x >= 0; x--) for (let y = n.length - 1; y >= 0; y--) dp[x][y] = o[x].k === now[n[y]] ? dp[x + 1][y + 1] + 1 : Math.max(dp[x + 1][y], dp[x][y + 1])
      for (let x = 0, y = 0; x < o.length && y < n.length;) {
        if (o[x].k === now[n[y]] && dp[x][y] === dp[x + 1][y + 1] + 1) { out.push({ id: o[x].id, i: n[y], k: o[x].k, born: false }); used.add(o[x].id); taken.add(n[y]); x++; y++ }
        else if (dp[x + 1][y] >= dp[x][y + 1]) x++
        else y++
      }
    }
    const pending: number[] = []
    now.forEach((k, i) => { if (k >= 0 && !taken.has(i)) pending.push(i) })
    const left = prev.filter((t) => !used.has(t.id))
    // a change of column counts triple: a tile that falls keeps its column rather than gliding over to a neighbour of the same kind
    const dist = (a: number, b: number) => 3 * (a % w - b % w) ** 2 + (Math.floor(a / w) - Math.floor(b / w)) ** 2
    for (const i of pending) {
      let best = -1
      left.forEach((t, j) => { if (t.k === now[i] && (best < 0 || dist(t.i, i) < dist(left[best].i, i))) best = j })
      if (best >= 0) out.push({ id: left.splice(best, 1)[0].id, i, k: now[i], born: false })
      else out.push({ id: nextId++, i, k: now[i], born: true })
    }
    // always in id order: a keyed list that is reordered moves its DOM nodes, and a node that was moved loses its CSS transition (the tile would jump)
    out.sort((a, b) => a.id - b.id)
    prev = out
    return out
  })
  return {
    get list() { return list },
    /** Tell it that the tiles in cells a and b are about to change places (call before the cells change): the matching then knows
     * exactly which tile went where, instead of guessing from the kinds (which is wrong when equal tiles are next to each other). */
    swap(a: number, b: number) {
      list // bring prev up to date first
      prev = prev.map((t) => (t.i === a ? { ...t, i: b } : t.i === b ? { ...t, i: a } : t))
    },
  }
}
