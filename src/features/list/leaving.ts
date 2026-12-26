import type { Attachment } from 'svelte/attachments'
import { input } from '../../state/input.svelte'

/**
 * Calls back once someone has gone elsewhere: after a click outside has done its
 * own job, or when Tab moves on. Switching windows doesn't count.
 */
export function leaving(onleave: () => void): Attachment<HTMLElement> {
  return (element) => {
    let isHere = true
    const leave = () => {
      if (isHere) onleave()
    }
    const onpointerdown = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      if (element.contains(target)) return
      const isScrollbar = event.offsetX > target.clientWidth
      if (target.matches('[data-scroller]') && isScrollbar) return

      // What was clicked mustn't move before the click lands on it. A finger
      // that turns out to be scrolling cancels instead.
      const press = new AbortController()
      const { signal } = press
      addEventListener('pointercancel', () => press.abort(), { signal })
      addEventListener(
        'pointerup',
        () => {
          press.abort()
          setTimeout(leave)
        },
        { signal },
      )
    }
    const onfocusout = ({ relatedTarget }: FocusEvent) => {
      // A mouse says where it's going by clicking, above.
      if (input.mode === 'mouse' || !(relatedTarget instanceof Node)) return
      if (!element.contains(relatedTarget)) setTimeout(leave)
    }
    addEventListener('pointerdown', onpointerdown)
    element.addEventListener('focusout', onfocusout)
    return () => {
      isHere = false
      removeEventListener('pointerdown', onpointerdown)
      element.removeEventListener('focusout', onfocusout)
    }
  }
}
