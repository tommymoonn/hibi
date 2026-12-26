import { starterIcons, type TrackerIcon } from './icons'

export interface CatalogIcon extends TrackerIcon {
  /** What else the icon could be searched by, each word after a space. */
  words: string
}

const starterCatalog: CatalogIcon[] = starterIcons.map((icon) => ({
  ...icon,
  words: '',
}))

/** Things people track that Lucide's own tags don't mention. */
const extraWords: Record<string, string> = {
  brain: 'meditate meditation mindfulness',
  'flower-2': 'yoga meditate',
  'person-standing': 'yoga posture',
  pill: 'vitamins supplements',
}

let catalog: Promise<CatalogIcon[]> | undefined
let loaded = starterCatalog

/** Every icon there is so far: the starters, until the catalogue is in. */
export const knownIcons = () => loaded

/** Every Lucide icon, starters first. Loaded once, on demand. */
export function loadCatalog() {
  catalog ??= import('virtual:icon-catalog').then(({ default: text }) => {
    const all = new Map(starterCatalog.map((icon) => [icon.name, icon]))
    for (const line of text.split('\n')) {
      const [name = '', words = '', d = ''] = line.split('\t')
      all.set(name, {
        name,
        node: [['path', { d }]],
        words: ` ${words} ${extraWords[name] ?? ''}`,
      })
    }
    loaded = [...all.values()]
    return loaded
  })
  // Let the next visit try again after a failed download.
  catalog.catch(() => (catalog = undefined))
  return catalog
}

function score({ name, words }: CatalogIcon, term: string): number {
  if (name === term) return 5
  if (name.startsWith(term)) return 4
  if (name.includes(`-${term}`)) return 3
  if (words.includes(` ${term}`)) return 2
  return name.includes(term) || words.includes(term) ? 1 : 0
}

/** Icons matching every term, best match first. */
export function searchIcons(icons: CatalogIcon[], query: string) {
  const terms = query
    .toLowerCase()
    .split(/[\s-]+/)
    .filter(Boolean)
  if (!terms.length) return icons

  const matches: { icon: CatalogIcon; total: number }[] = []
  for (const icon of icons) {
    const scores = terms.map((term) => score(icon, term))
    if (scores.every(Boolean)) {
      matches.push({ icon, total: scores.reduce((a, b) => a + b, 0) })
    }
  }
  return matches.sort((a, b) => b.total - a.total).map(({ icon }) => icon)
}
