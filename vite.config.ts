import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'
import { iconCatalog } from './vite/icon-catalog.ts'

const PORT = 47318

export default defineConfig({
  // Relative, so that it works in a folder such as GitHub Pages' /hibi/.
  base: './',
  plugins: [svelte(), tailwindcss(), iconCatalog()],
  // The browser keeps habits by address, so the port never moves to a free one.
  server: { port: PORT, strictPort: true },
  preview: { port: PORT, strictPort: true },
  build: {
    // The first versions with light-dark() and colours derived from others.
    target: ['chrome123', 'firefox128', 'safari18'],
    // The icons are one long string, only fetched to choose from.
    chunkSizeWarningLimit: 700,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
})
