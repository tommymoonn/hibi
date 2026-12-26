import { recall, remember } from './preference'

const KEY = 'hibi:shortcuts'

/** Single letters get in the way of talking to a computer, so they can go. */
class Shortcuts {
  areOn = $state(recall(KEY) !== 'off')

  toggle() {
    this.areOn = !this.areOn
    remember(KEY, this.areOn ? 'on' : 'off')
  }

  allows(key: string) {
    return this.areOn || key.length > 1
  }
}

export const shortcuts = new Shortcuts()
