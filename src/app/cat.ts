import cat from '../content/cat.json'
import { makeRng, type Rng } from '../core/rng'

/** What a debug preview currently shows (to highlight the matching frame next to it). */
export interface StageInfo { step: number; idx: number; anim: string; f: number; propAnim?: string; propF?: number }

/** A second sprite shown with the cat, e.g. the ball rolling ahead of it: `ahead` px in front of the cat. */
export interface Prop { anim: string; ahead: number; fps: number }
/** One thing the cat does: play frames `seq` of animation `anim` at `fps` for `ms`, moving `speed` px/s forwards. */
export interface Step { anim: string; seq: number[]; fps: number; ms: number; speed: number; prop?: Prop }

/** Only these players see the cat often (case does not matter): Yumi, Mara and Puky. Other names get it every 5 to 10 minutes. */
export const catFriend = (name: string) => ['yumi', 'mara', 'puky'].includes(name.trim().toLowerCase())

type Sheet = { file: string; w: number; h: number; ground: number }
export const sheets = cat.sheets as Record<string, Sheet>
export const anims = cat.anims as Record<string, { sheet: string; row: number; frames: number; loop: boolean }>
export const CELL_W = Math.max(...Object.values(sheets).map((s) => s.w))
export const CELL_H = Math.max(...Object.values(sheets).map((s) => s.h))
export const frameCount = (a: string) => anims[a].frames
const range = (a: string) => Array.from({ length: frameCount(a) }, (_, i) => i)

/** Where frame `f` of animation `name` is on its sheet. */
export function framePos(name: string, f: number) {
  const a = anims[name], s = sheets[a.sheet]
  return { file: s.file, w: s.w, h: s.h, ground: s.ground, x: -f * s.w, y: -a.row * s.h }
}

const once = (anim: string, fps: number, speed = 0, reverse = false): Step => ({ anim, seq: reverse ? range(anim).reverse() : range(anim), fps, ms: (frameCount(anim) / fps) * 1000, speed })
const make = (anim: string, seq: number[], fps: number, speed = 0, prop?: Prop): Step => ({ anim, seq, fps, ms: (seq.length / fps) * 1000, speed, prop })

/**
 * Recipes for grooming: a list of segments, each plays `intro` once, `loop` a few times, `outro` once.
 * The frame numbers come from looking at the sheets (Debug > Cat). The cat sits facing right, so the paw nearest
 * to us is its RIGHT one and the far one its LEFT one. Known from looking at them: wash_face frames 1 and 2 lick the
 * left paw, frames 3 and 4 wipe the face with the right paw; groom_paw and groom_face use the right paw.
 * A paw must lick and wipe consistently: one paw several times, then the other. There are no frames that wipe the
 * face with the LEFT paw, so face washing uses the right paw only until such frames exist.
 */
export interface Segment { anim: string; label?: string; intro?: number[]; loop: number[]; outro?: number[]; fps: number; times: [number, number] }
export const RECIPES: Record<string, Segment[]> = {
  groom_paw: [ // lick the right paw several times, put it down, then lick the left one several times
    { anim: 'groom_paw', label: 'right paw: lick', intro: [0], loop: [1, 2], outro: [4, 5, 6, 7], fps: 8, times: [4, 6] }, // groom_paw frame 3 is not used
    { anim: 'wash_face', label: 'left paw: lick', intro: [0], loop: [1, 2], outro: [5, 6, 7], fps: 7, times: [4, 6] },
  ],
  wash_face: [ // right paw: lick it, then wipe the face with it
    { anim: 'groom_paw', label: 'right paw: lick', intro: [0], loop: [1, 2], fps: 8, times: [3, 4] },
    { anim: 'wash_face', label: 'right paw: wipe', loop: [3, 4], outro: [5, 6, 7], fps: 7, times: [3, 4] },
  ],
  groom_face: [{ anim: 'groom_face', label: 'right paw', loop: [0, 1, 2, 3, 4, 5], outro: [6, 7], fps: 9, times: [2, 3] }],
  lick_flank: [{ anim: 'lick_flank', intro: [0], loop: [1, 2, 3, 4, 5], outro: [6, 7], fps: 7, times: [2, 3] }],
  wash_leg: [{ anim: 'wash_leg', loop: [0, 1, 2, 3, 4, 5, 6, 7], fps: 7, times: [1, 1] }], // as drawn, once
  blink: [{ anim: 'blink', loop: [0, 1, 2, 3], fps: 6, times: [2, 2] }], // eyes open, half, closed, half: twice
  ball_bat: [{ anim: 'ball_bat', intro: [0, 1], loop: [2, 3], outro: [4, 5, 6, 7], fps: 7, times: [2, 2] }], // the pat (frames 2 and 3) twice
  sleep: [{ anim: 'sleep', loop: [0, 1], fps: 2, times: [8, 14] }], // breathing: frames 1 and 2 over and over, 8 to 14 s
  sit_tail: [{ anim: 'sit_tail', loop: [0, 1, 2, 3, 4, 5, 6, 7], fps: 8, times: [2, 3] }],
}
/** The steps of a recipe; the number of repeats is picked with rng, else the lowest. */
export function recipeSteps(name: string, rng?: Rng): Step[] {
  return RECIPES[name].map((g) => {
    const times = rng ? g.times[0] + Math.floor(rng() * (g.times[1] - g.times[0] + 1)) : g.times[0]
    return make(g.anim, [...(g.intro ?? []), ...Array.from({ length: times }, () => g.loop).flat(), ...(g.outro ?? [])], g.fps)
  })
}

const WALK = { fps: 9, speed: 110 }, RUN = { fps: 14, speed: 260 }
const pickOf = <T>(rng: Rng, list: T[]) => list[Math.floor(rng() * list.length)]

/** The ball game: the cat chases the rolling ball (cat frames + the ball sprite on its own), pounces on it, sits, gets up. */
export function ballGame(rng: Rng, room: number): Step[] {
  const speed = 210, ms = Math.min(2500 + rng() * 1500, (room / speed) * 1000)
  // crouching: the ball lies still in front (the sprite on its own); from frame 3 on the ball is part of the picture
  const pounce = [make('ball_pounce', [0, 1, 2], 7, 0, { anim: 'ball', ahead: 150, fps: 0 }), make('ball_pounce', [3, 4, 5, 6, 7], 7), once('sit_down', 8, 0, true)]
  if (ms < 1200) return pounce // not enough room to run
  return [make('ball_chase', [1, 2, 3, 4, 5, 6, 7], 12, speed, { anim: 'ball', ahead: 175, fps: 22 }), ...pounce].map((s, i) => (i === 0 ? { ...s, ms } : s))
}

/** The second ball game: the cat sits in front of the ball, pats it away and watches it roll (the ball is painted into the frames), then gets up. */
export const ballBat = (): Step[] => [...recipeSteps('ball_bat'), once('sit_down', 8, 0, true)]

/** What the cat does at its stopping place (`room` px of screen are left in its direction); it starts and ends standing. */
function activity(rng: Rng, room: number): Step[] {
  const r = rng()
  if (r < 0.35) { // sit down, do a few things, stand up
    const idle = ['sit_tail', 'groom_paw', 'groom_face', 'wash_paw', 'wash_face', 'lick_flank', 'wash_leg', 'yawn', 'blink']
    const steps = [once('sit_down', 8)]
    for (let i = 0, n = 2 + Math.floor(rng() * 2); i < n; i++) {
      const a = pickOf(rng, idle)
      steps.push(...(RECIPES[a] ? recipeSteps(a, rng) : [once(a, 6)]))
    }
    return [...steps, once('sit_down', 8, 0, true)]
  }
  if (r < 0.5) return [make('stretch', [0, 1, 2, 3, 2, 1, 0], 7)] // frames 1 to 4 and back: the two last drawn frames do not return to standing
  if (r < 0.65) return [once('jump', 10, 90)]
  if (r < 0.8) return rng() < 0.5 ? ballGame(rng, room) : ballBat()
  return [once('lie_down', 6), ...recipeSteps('sleep', rng), once('lie_down', 6, 0, true), once('sit_down', 8, 0, true)]
}

/**
 * How the game uses each animation, found by playing many visits: 'drawn' = some step shows it exactly as drawn
 * (all frames in order, once, or all backwards), 'combined' = only looped, cut up, repeated or combined with a prop,
 * 'unused' = never. Stays right when the recipes change.
 */
export function usage(): Record<string, 'drawn' | 'combined' | 'unused'> {
  const out: Record<string, 'drawn' | 'combined' | 'unused'> = Object.fromEntries(Object.keys(anims).map((a) => [a, 'unused']))
  const mark = (a: string, how: 'drawn' | 'combined') => { if (out[a] !== 'drawn') out[a] = how }
  for (let seed = 1; seed <= 300; seed++) {
    for (const s of plan(makeRng(seed), 1400, 230).steps) {
      const n = frameCount(s.anim), full = s.seq.length === n && s.seq.every((f, i) => f === i || f === n - 1 - i) && Math.abs(s.ms - (n / s.fps) * 1000) < 1
      mark(s.anim, full && !s.prop ? 'drawn' : 'combined')
      if (s.prop) mark(s.prop.anim, 'combined')
    }
  }
  return out
}

/** A whole visit: walks in from one side, stops somewhere, does something, leaves on the other side. */
export function plan(rng: Rng, width: number, cellW: number): { dir: 1 | -1; startX: number; steps: Step[] } {
  const dir: 1 | -1 = rng() < 0.5 ? 1 : -1
  const gait = rng() < 0.25 ? RUN : WALK, name = gait === RUN ? 'run' : 'walk'
  const startX = dir > 0 ? -cellW / 2 : width + cellW / 2
  const endX = dir > 0 ? width + cellW / 2 : -cellW / 2
  const stopX = width * (0.2 + rng() * 0.6)
  const act = rng() < 0.15 ? [] : activity(rng, Math.abs(endX - stopX) - cellW)
  const leg = (from: number, to: number): Step => ({ ...make(name, range(name), gait.fps, gait.speed), ms: Math.max(1, (Math.abs(to - from) / gait.speed) * 1000) })
  const x = act.reduce((x, s) => x + (dir * s.speed * s.ms) / 1000, stopX) // where the activity ends (the cat may have moved)
  return { dir, startX, steps: [leg(startX, stopX), ...act, leg(x, endX)] }
}
