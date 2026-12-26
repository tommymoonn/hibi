import { toast as sonner } from 'svelte-sonner'
import type { Undo } from '../domain/journal.svelte'

const TIME_TO_UNDO = 10_000

class Toast {
  /** Latest last. They outlive their toasts, for Ctrl+Z. */
  #undos: { id: string | number; undo: Undo }[] = []

  say(text: string) {
    sonner(text)
  }

  warn(text: string) {
    sonner.error(text)
  }

  /** `expires` is for an undo that would take later changes with it. */
  offerUndo(text: string, undo: Undo, { expires = false } = {}) {
    const forget = () => {
      if (expires) this.#take(id)
    }
    const id = sonner(text, {
      duration: TIME_TO_UNDO,
      action: { label: 'Undo', onClick: () => this.#take(id)?.undo() },
      onAutoClose: forget,
      onDismiss: forget,
    })
    this.#undos.push({ id, undo })
  }

  get canUndo() {
    return this.#undos.length > 0
  }

  /** What comes back says enough, so nothing else does. */
  undo() {
    const last = this.#undos.pop()
    if (!last) return
    last.undo()
    sonner.dismiss(last.id)
  }

  hide() {
    sonner.dismiss()
  }

  #take(id: string | number) {
    const index = this.#undos.findIndex((undo) => undo.id === id)
    return index < 0 ? undefined : this.#undos.splice(index, 1)[0]
  }
}

export const toast = new Toast()
