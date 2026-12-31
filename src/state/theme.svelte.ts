import { MediaQuery } from 'svelte/reactivity'
import { withoutMotion } from '../motion'
import { remember } from './preference'

type Theme = 'light' | 'dark'

/** Read by index.html as well, before the first paint. */
const KEY = 'hibi:theme'

const isTheme = (value: unknown): value is Theme =>
  value === 'light' || value === 'dark'

/** Follows the system until the user chooses. */
class ThemeChoice {
  #system = new MediaQuery('(prefers-color-scheme: dark)', true)
  #chosen: Theme | null = $state(null)

  current: Theme = $derived(
    this.#chosen ?? (this.#system.current ? 'dark' : 'light'),
  )

  constructor() {
    const { theme } = document.documentElement.dataset
    if (isTheme(theme)) this.#chosen = theme
  }

  /** Null to follow the system. */
  get choice() {
    return this.#chosen
  }

  /** All at once. A fade would grey out every word halfway through. */
  choose(next: Theme | null) {
    withoutMotion(() => {
      this.#chosen = next
      document.documentElement.dataset.theme = next ?? ''
    })
    remember(KEY, next ?? '')
  }

  toggle() {
    this.choose(this.current === 'dark' ? 'light' : 'dark')
  }

  /** Colours the browser around the page to match. */
  paintBrowser() {
    $effect(() => {
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute(
          'content',
          this.current === 'dark' ? '#17181b' : '#f7f7f9',
        )
    })
  }
}

export const theme = new ThemeChoice()
