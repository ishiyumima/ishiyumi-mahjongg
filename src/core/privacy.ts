import { consent, rememberDecision } from './consent.svelte'
import { save as saveSettings } from './settings.svelte'
import { flush, forget } from './records'
import { flushMine } from '../games/solitaire/custom.svelte'

/** Allow: keep what is on screen now (settings, results so far) and everything from now on. */
export function allow() {
  rememberDecision('yes')
  saveSettings()
  flush()
  flushMine()
}

/** Decline or withdraw: delete what was stored; the game keeps working for this visit only. */
export function decline() {
  rememberDecision('no')
  forget()
}

export { consent }
