import { SvelteSet } from 'svelte/reactivity'

const names: Record<string, string> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Enter: 'enter',
  Escape: 'esc',
  ' ': 'space',
}

export const keyName = (event: KeyboardEvent) =>
  names[event.key] ?? event.key.toLowerCase()

export const isTyping = ({ target }: Event) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement

export const hasModifier = (event: KeyboardEvent) =>
  event.metaKey || event.ctrlKey || event.altKey

/** Keys that still mean something to the app while a field has focus. */
const fieldKeys = ['up', 'down', 'enter', 'esc']

/**
 * The mouse and the keyboard each have their own look. Using the keyboard
 * switches to it; only a click or Esc switches back, never moving the mouse.
 */
class Input {
  mode: 'mouse' | 'keys' = $state('mouse')
  /** The keys held down now, so that the key caps on screen can follow. */
  pressed = new SvelteSet<string>()

  /** Returns whether the keyboard was already in use. */
  useKeys() {
    const already = this.mode === 'keys'
    this.#setMode('keys')
    return already
  }

  useMouse() {
    this.#setMode('mouse')
    this.#blurButton()
  }

  /** Or Space would press it again. An open menu still needs its keys. */
  #blurButton() {
    const { activeElement } = document
    if (!(activeElement instanceof HTMLButtonElement)) return
    if (activeElement.ariaExpanded === 'true') return
    activeElement.blur()
    // Keys that scroll go to whatever scrolls around it.
    activeElement
      .closest<HTMLElement>('[data-scroller]')
      ?.focus({ preventScroll: true })
  }

  // Set on the page straight away: focus rings must not wait for an update.
  #setMode(mode: 'mouse' | 'keys') {
    if (mode === this.mode) return
    this.mode = mode
    document.documentElement.dataset.input = mode
  }

  start() {
    const listeners = new AbortController()
    const { signal } = listeners
    addEventListener(
      'keydown',
      (event) => {
        const key = keyName(event)
        if (key === 'tab') this.useKeys()
        if (hasModifier(event)) return
        if (!isTyping(event) || fieldKeys.includes(key)) this.pressed.add(key)
      },
      { capture: true, signal },
    )
    addEventListener('keyup', (e) => this.pressed.delete(keyName(e)), {
      signal,
    })
    addEventListener('blur', () => this.pressed.clear(), { signal })
    addEventListener('pointerdown', () => this.useMouse(), {
      capture: true,
      signal,
    })
    addEventListener(
      'click',
      ({ detail, target }) => {
        // Not what a dialog it opened has chosen to start on.
        const isPressed = document.activeElement?.contains(target as Node)
        if (detail > 0 && isPressed) this.#blurButton()
      },
      { signal },
    )
    return () => listeners.abort()
  }
}

export const input = new Input()
