/*
 * Opens Hibi at once, with or without a connection. What was saved is shown
 * straight away, and a newer version is fetched behind it for the next visit.
 */
const CACHE = 'hibi'
// The folder this file is in, as Hibi may not be at the root of its address.
const SHELL = new URL('.', location.href).pathname

/** Saves a page with everything it needs, then drops what it doesn't. */
async function saveApp() {
  const page = await fetch(SHELL, { cache: 'no-cache' })
  if (!page.ok) return
  const html = await page.clone().text()
  const cache = await caches.open(CACHE)
  const current = await cache.match(SHELL)
  if (html === (await current?.text())) return

  const files = await linkedFrom(html)
  const saved = new Set(
    (await cache.keys()).map(({ url }) => new URL(url).pathname),
  )
  await cache.addAll(files.filter((file) => !saved.has(file)))
  await cache.put(SHELL, page)
  for (const file of saved) {
    if (file !== SHELL && !files.includes(file)) await cache.delete(file)
  }
}

/** Follows links from the page to its files, and from those to theirs. */
async function linkedFrom(html) {
  const pattern = /(?:assets|\.)\/[\w.-]+\.(?:js|css|woff2)/g
  const found = new Set([`${SHELL}favicon.svg`, `${SHELL}manifest.webmanifest`])
  const queue = [html]
  while (queue.length) {
    for (const match of queue.pop().match(pattern) ?? []) {
      const file = `${SHELL}assets/${match.split('/').pop()}`
      if (found.has(file)) continue
      found.add(file)
      if (/\.(js|css)$/.test(file)) queue.push(await (await fetch(file)).text())
    }
  }
  return [...found]
}

addEventListener('install', (event) =>
  event.waitUntil(saveApp().then(() => self.skipWaiting())),
)
addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  if (new URL(request.url).origin !== location.origin) return
  const isPage = request.mode === 'navigate'
  event.respondWith(
    caches
      // Hosts may vary answers by who asks. These files are the same for all.
      .match(isPage ? SHELL : request, { ignoreVary: true })
      .then((saved) => saved ?? fetch(request)),
  )
  if (isPage) event.waitUntil(saveApp().catch(() => undefined))
})
