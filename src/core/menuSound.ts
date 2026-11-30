import { play } from './sound'

/** Svelte action for menu items: a soft tick when the pointer or keyboard focus arrives, the click sound on a click. */
export function menuSound(node: HTMLElement) {
  let last = 0
  const hover = () => {
    const now = performance.now()
    if (now - last > 80) { last = now; play('hover') } // not again for fast sweeps over several items
  }
  const click = () => play('select')
  node.addEventListener('pointerenter', hover)
  node.addEventListener('focus', hover)
  node.addEventListener('click', click)
  return {
    destroy() {
      node.removeEventListener('pointerenter', hover)
      node.removeEventListener('focus', hover)
      node.removeEventListener('click', click)
    },
  }
}
