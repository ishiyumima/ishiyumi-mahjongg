/** Does the player allow the game to keep high scores and settings in this browser? Asked once, on first start. */
const KEY = 'ishiyumi.consent'

function load(): 'yes' | 'no' | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'yes' || v === 'no' ? v : null
  } catch {
    return null
  }
}

export const consent = $state<{ value: 'yes' | 'no' | null }>({ value: load() })

export const canStore = () => consent.value === 'yes'

/** Only the decision itself is always remembered, so the question is not asked again. */
export function rememberDecision(v: 'yes' | 'no') {
  consent.value = v
  try { localStorage.setItem(KEY, v) } catch { /* private mode: asked again next time */ }
}
