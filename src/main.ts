import { mount } from 'svelte'
import App from './App.svelte'
import { loadCatalog } from './domain/icon-catalog'
import './styles/index.css'

mount(App, { target: document.getElementById('app')! })

// Once there's nothing better to do, so that choosing an icon starts with all.
addEventListener('load', () => {
  setTimeout(() => loadCatalog().catch(() => undefined), 300)
})

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // After the first visit has everything it asked for.
  addEventListener('load', async () => {
    await navigator.serviceWorker.register('/sw.js').catch(() => undefined)
    // Asks the browser not to clear the habits when it's short of space.
    await navigator.storage?.persist?.()
  })
}
