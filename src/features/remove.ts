import { tick } from 'svelte'
import type { Habit, Measure, Undo } from '../domain/journal.svelte'
import { clock } from '../state/clock.svelte'
import { screen } from '../state/screen.svelte'
import { toast } from '../state/toast.svelte'
import { glide } from '../motion'
import { list } from './list/list.svelte'

/** Whatever goes can come straight back. */
async function takeAway(text: string, remove: () => Undo) {
  let undo: Undo | undefined
  screen.dialog = null
  // Its dialog leaves whole, and then the row can be seen to go.
  await tick()
  const closing = [...document.querySelectorAll('dialog')].flatMap((dialog) =>
    dialog.getAnimations(),
  )
  await Promise.allSettled(closing.map(({ finished }) => finished))

  glide(() => (undo = remove()))
  list.keepFocus()
  toast.offerUndo(text, () => {
    glide(() => undo?.())
    list.keepFocus()
  })
}

export const removeWithUndo = (name: string, remove: () => Undo) =>
  takeAway(`${name} deleted`, remove)

export const retire = (item: Habit | Measure) =>
  takeAway(`${item.name} retired`, () => {
    item.retiredOn = clock.today
    return () => (item.retiredOn = undefined)
  })

export function bringBack(item: Habit | Measure) {
  screen.dialog = null
  glide(() => item.bringBack(clock.today))
  // One may still offer to undo the retiring.
  toast.hide()
  toast.say(`${item.name} is back`)
}
