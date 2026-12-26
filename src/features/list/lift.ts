import type { Attachment } from 'svelte/attachments'
import { type Box, float, settle } from '../../motion'
import { screen } from '../../state/screen.svelte'

/** What picking something up means to the list it's in. */
interface Lift {
  onlift: (box: Box, element: HTMLElement) => void
  /** Where it's held now. */
  onmove: (held: Box) => void
  /** Once it has landed in its slot. */
  onland: () => void
}

/** How far a mouse goes before a press is no longer a click. */
const SLOP = 5
/** How long a finger rests first, as moving one scrolls. */
const HOLD = 280
/** How near the top or bottom the page starts to scroll. */
const EDGE = 96

let isHolding = false

/** Where it belongs, whatever is still gliding there. */
export function restingBox(element: Element): Box {
  let { left, top } = element.getBoundingClientRect()
  const { width, height } = element.getBoundingClientRect()
  let moving: Element | null | undefined = element
  while (moving) {
    const { e, f } = new DOMMatrix(getComputedStyle(moving).transform)
    left -= e
    top -= f
    moving = moving.parentElement?.closest('[data-glide]')
  }
  return { left, top, width, height }
}

/** A still copy to carry, so that nothing about it changes in the hand. */
function copyOf(element: HTMLElement, box: Box) {
  const copy = element.cloneNode(true) as HTMLElement
  for (const part of [copy, ...copy.querySelectorAll('*')]) {
    for (const { name } of [...part.attributes]) {
      if (name.startsWith('data-') || name === 'id') part.removeAttribute(name)
    }
  }
  copy.classList.add('held')
  float(copy, box, getComputedStyle(element).getPropertyValue('--tint'))
  return copy
}

/**
 * Lets an element be picked up and carried: by moving a mouse, or by resting a
 * finger on it. With a `handle`, only from there.
 */
export const liftable =
  (lift: Lift, handle?: string): Attachment<HTMLElement> =>
  (element) => {
    let isHeld = false

    function press(event: PointerEvent) {
      if (isHolding || event.button !== 0 || !event.isPrimary) return
      if (handle && !(event.target as Element).closest(handle)) return
      const isTouch = event.pointerType === 'touch'
      const waiting = new AbortController()
      const { signal } = waiting
      const timer = isTouch
        ? setTimeout(() => {
            waiting.abort()
            carry(event)
          }, HOLD)
        : undefined
      signal.addEventListener('abort', () => clearTimeout(timer))
      addEventListener('pointerup', () => waiting.abort(), { signal })
      addEventListener('pointercancel', () => waiting.abort(), { signal })
      addEventListener(
        'pointermove',
        ({ clientX, clientY }) => {
          const x = clientX - event.clientX
          const y = clientY - event.clientY
          if (Math.hypot(x, y) < SLOP) return
          waiting.abort()
          if (!isTouch) carry(event)
        },
        { signal },
      )
    }

    function carry(start: PointerEvent) {
      const box = restingBox(element)
      const copy = copyOf(element, box)
      const carrying = new AbortController()
      const { signal } = carrying
      let { clientX, clientY } = start
      let frame = 0
      const scrolled = screen.scroller?.scrollTop ?? 0

      isHolding = isHeld = true
      document.documentElement.dataset.holding = ''
      lift.onlift(box, element)

      function follow() {
        const x = Math.round(clientX - start.clientX)
        const y = Math.round(clientY - start.clientY)
        copy.style.transform = `translate(${x}px, ${y}px)`
        lift.onmove({ ...box, left: box.left + x, top: box.top + y })
      }

      function scroll() {
        frame = requestAnimationFrame(scroll)
        const { scroller } = screen
        if (!scroller) return
        const { top, bottom } = scroller.getBoundingClientRect()
        const above = Math.max(0, top + EDGE - clientY)
        const below = Math.max(0, clientY - (bottom - EDGE))
        const before = scroller.scrollTop
        scroller.scrollTop += Math.ceil((below - above) / 8)
        if (scroller.scrollTop !== before) follow()
      }

      async function finish(isDropped: boolean) {
        carrying.abort()
        cancelAnimationFrame(frame)
        if (!isDropped) {
          const by = (screen.scroller?.scrollTop ?? 0) - scrolled
          lift.onmove({ ...box, top: box.top - by })
        }
        const slot = document.querySelector('[data-slot]')
        if (slot) {
          const { left, top } = restingBox(slot)
          const x = left - box.left
          const y = top - box.top
          await settle(copy, `translate(${x}px, ${y}px)`)
        }
        lift.onland()
        copy.remove()
        delete document.documentElement.dataset.holding
        isHolding = isHeld = false
      }

      addEventListener(
        'pointermove',
        (event) => {
          if (event.pointerId !== start.pointerId) return
          ;({ clientX, clientY } = event)
          follow()
        },
        { signal },
      )
      addEventListener('pointerup', () => void finish(true), { signal })
      addEventListener('pointercancel', () => void finish(false), { signal })
      addEventListener('blur', () => void finish(false), { signal })
      addEventListener(
        'keydown',
        (event) => {
          // Both hands are full: Esc lets go, and other keys wait.
          event.preventDefault()
          event.stopImmediatePropagation()
          if (event.key === 'Escape') void finish(false)
        },
        { signal, capture: true },
      )
      frame = requestAnimationFrame(scroll)
    }

    const stopScroll = (event: TouchEvent) => {
      if (isHeld) event.preventDefault()
    }
    // Letting go isn't a click.
    const stopClick = (event: MouseEvent) => {
      if (!isHeld) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    element.addEventListener('pointerdown', press)
    element.addEventListener('touchmove', stopScroll, { passive: false })
    element.addEventListener('contextmenu', stopClick)
    element.addEventListener('click', stopClick, { capture: true })
    return () => {
      element.removeEventListener('pointerdown', press)
      element.removeEventListener('touchmove', stopScroll)
      element.removeEventListener('contextmenu', stopClick)
      element.removeEventListener('click', stopClick, { capture: true })
    }
  }
