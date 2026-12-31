import { flushSync } from 'svelte'

/**
 * Only small marks bounce. Surfaces ease out, and changing days by
 * keyboard is instant.
 */

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'

/** A damped spring as an easing curve. Lower damping bounces more. */
function spring(damping: number, steps = 40) {
  const decay = 6.4
  const wave = (decay / damping) * Math.sqrt(1 - damping ** 2)
  const points = Array.from({ length: steps }, (_, i) => {
    const t = i / steps
    const swing = Math.cos(wave * t) + (decay / wave) * Math.sin(wave * t)
    return (1 - Math.exp(-decay * t) * swing).toFixed(4)
  })
  return `linear(${points.join(', ')}, 1)`
}

const SPRING = spring(0.7)

/** Names for the animations started here, so that they can be stopped. */
const MARK = 'mark'
const GLIDE = 'glide'

const prefersStillness = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches

function play(
  element: Element | null | undefined,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  if (!element || prefersStillness()) return
  element.animate(keyframes, { id: MARK, ...options })
}

/** One small spring, for a mark that has just changed. */
export const pop = (element: Element | null | undefined) =>
  play(element, [{ transform: 'scale(0.8)' }, { transform: 'none' }], {
    duration: 300,
    easing: SPRING,
  })

/** A dialog that has just changed what's in it, and with that its height. */
export function resize(element: HTMLElement, from: number) {
  const to = element.offsetHeight
  if (from === to || document.documentElement.dataset.input === 'keys') return
  play(
    element,
    [
      { height: `${from}px`, overflow: 'clip' },
      { height: `${to}px`, overflow: 'clip' },
    ],
    { duration: 240, easing: EASE_OUT },
  )
}

/** Something let go of travels the rest of the way, and stays there. */
export async function settle(element: HTMLElement, transform: string) {
  if (!prefersStillness()) {
    const options = { duration: 200, easing: EASE_OUT }
    await element.animate([{}, { transform }], options).finished
  }
  element.style.transform = transform
}

const WAVE = [0, 50, 90, 120, 140]

/** One mark in a wave of them, once nothing is left to do tonight. */
export const swell = (element: Element | null | undefined, index: number) =>
  play(
    element,
    [
      { transform: 'none' },
      { transform: 'scale(1.15)', offset: 0.35 },
      { transform: 'none' },
    ],
    {
      duration: 360,
      delay: 120 + (WAVE[index] ?? WAVE.at(-1)!),
      easing: EASE_OUT,
    },
  )

/** Brings new words in where others were, once the row has filled. */
export const reveal = (element: Element | null | undefined) =>
  play(
    element,
    [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 280, delay: 120, easing: EASE_OUT, fill: 'backwards' },
  )

/** What a change of day brings in, from the side that day is on. */
export function turn(from: -1 | 1) {
  if (document.documentElement.dataset.input === 'keys') return
  for (const element of document.querySelectorAll('h1, main')) {
    play(
      element,
      [
        { opacity: 0, transform: `translateX(${from * 36}px)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240, easing: EASE_OUT },
    )
  }
}

/** Applies a change in one step, and settles anything already moving. */
export function withoutMotion(change: () => void) {
  for (const animation of document.getAnimations()) {
    if (animation.id === MARK || animation.id === GLIDE) animation.cancel()
  }
  flushSync(change)
  for (const animation of document.getAnimations()) {
    if (!(animation instanceof CSSTransition)) continue
    const { target } = animation.effect as KeyframeEffect
    if (!target?.closest('[data-turning]')) animation.finish()
  }
}

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

/** Something that glides, as it is right now. */
interface Place {
  element: HTMLElement
  parent: HTMLElement | null
  box: Box
  opacity: string
  tint: string
}

function placeOf(element: HTMLElement): Place {
  const style = getComputedStyle(element)
  return {
    element,
    parent: element.parentElement?.closest<HTMLElement>('[data-glide]') ?? null,
    box: element.getBoundingClientRect(),
    opacity: style.opacity,
    tint: style.getPropertyValue('--tint'),
  }
}

/**
 * What it's known by. A name lets something be followed into another list,
 * where it's drawn again from the start.
 */
const nameOf = (element: HTMLElement) => element.dataset.glide || element

function places() {
  const elements = document.querySelectorAll<HTMLElement>('[data-glide]')
  return new Map(
    [...elements]
      .filter((element) => element.checkVisibility())
      .map((element) => [nameOf(element), placeOf(element)]),
  )
}

/** Takes an element out of the page and holds it over it, just as it was. */
export function float(element: HTMLElement, box: Box, tint: string) {
  const { style } = element
  element.inert = true
  style.setProperty('--tint', tint)
  style.position = 'fixed'
  style.margin = '0'
  for (const side of ['left', 'top', 'width', 'height'] as const) {
    style[side] = `${box[side]}px`
  }
  document.body.append(element)
}

/** What has just gone fades where it was. */
async function fadeAway({ element, box, tint }: Place) {
  float(element, box, tint)
  const options = { duration: 160, easing: EASE_OUT }
  await element.animate([{ opacity: 1 }, { opacity: 0 }], options).finished
  element.remove()
}

/**
 * Applies a change that adds, removes or reorders. Every element marked with
 * `data-glide` then travels from where it was, new ones fade in, and what's
 * gone fades out. Scrolling that belongs to the change goes in `scroll`, to
 * become part of the travel.
 */
export function glide(change: () => void, scroll?: () => void) {
  if (prefersStillness()) {
    flushSync(change)
    scroll?.()
    return
  }

  const before = places()
  // Something carried lands from its slot, so it's already there.
  const slot = document.querySelector<HTMLElement>('[data-slot]')
  if (slot) before.set(slot.dataset.slot!, placeOf(slot))

  flushSync(change)
  scroll?.()

  for (const { element } of before.values()) {
    for (const animation of element.getAnimations()) {
      if (animation.id === GLIDE) animation.cancel()
    }
  }

  // Measure everything first, so that no animation affects a measurement.
  const after = places()
  const travels = new Map<HTMLElement, { x: number; y: number }>()
  /** New groups that something known has moved into: they don't fade it. */
  const hosts = new Set<HTMLElement | null>()
  for (const [name, { element, parent, box }] of after) {
    const was = before.get(name)
    if (!was) continue
    const x = was.box.left - box.left
    const y = was.box.top - box.top
    travels.set(element, { x, y })
    hosts.add(parent)
  }
  const options = { id: GLIDE, duration: 260, easing: EASE_OUT }

  for (const [name, { element, parent }] of after) {
    const was = before.get(name)
    const travel = travels.get(element)
    const outer = parent && travels.get(parent)
    if (!was || !travel) {
      const isInNewGroup = parent && !outer && !hosts.has(parent)
      if (hosts.has(element) || isInNewGroup) continue
      element.animate(
        [
          { opacity: 0, transform: 'translateY(-6px)' },
          { opacity: 1, transform: 'none' },
        ],
        options,
      )
      continue
    }
    // An element inside another only travels what its parent doesn't cover.
    const x = travel.x - (outer?.x ?? 0)
    const y = travel.y - (outer?.y ?? 0)
    if (Math.hypot(x, y) < 0.5) continue
    // On its way to another list, it passes over the others.
    const zIndex = was.element === element ? 'auto' : '1'
    const transform = `translate(${x}px, ${y}px)`
    element.animate(
      [
        { zIndex, opacity: was.opacity, transform },
        { zIndex, opacity: 1, transform: 'none' },
      ],
      options,
    )
  }

  for (const [name, was] of before) {
    // Something inside a group that has gone too goes with it.
    const isInGroup = was.parent && !was.parent.isConnected
    if (after.has(name) || was.element.isConnected || isInGroup) continue
    if (was.element !== slot) void fadeAway(was)
  }
}
