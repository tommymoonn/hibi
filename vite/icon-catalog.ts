import { createRequire } from 'node:module'
import type { IconNode } from 'lucide'
import type { Plugin } from 'vite'

const ID = 'virtual:icon-catalog'
const require = createRequire(import.meta.url)

type Shape = IconNode[number]

/** Any Lucide shape as path data that can follow other path data. */
function toPath([tag, attributes]: Shape) {
  const a = attributes as Record<string, string | undefined>
  const n = (key: string) => Number(a[key] ?? 0)
  const arc = (rx: number, ry: number, x: number, y: number) =>
    `a${rx} ${ry} 0 0 1 ${x} ${y}`

  switch (tag) {
    case 'path':
      // A leading “m” is absolute, but only while nothing comes before it.
      return (a.d ?? '')
        .trim()
        .replace(
          /^m\s*(-?(?:\d+\.?\d*|\.\d+))[\s,]*(-?(?:\d+\.?\d*|\.\d+))[\s,]*(?=(.))/,
          (_, x: string, y: string, next: string) =>
            `M${x} ${y}${/[a-z]/i.test(next) ? '' : 'l'}`,
        )
    case 'circle':
    case 'ellipse': {
      const rx = n(tag === 'circle' ? 'r' : 'rx')
      const ry = n(tag === 'circle' ? 'r' : 'ry')
      const start = `M${n('cx') - rx} ${n('cy')}`
      return `${start}${arc(rx, ry, 2 * rx, 0)}${arc(rx, ry, -2 * rx, 0)}z`
    }
    case 'rect': {
      const [x, y, w, h] = [n('x'), n('y'), n('width'), n('height')]
      const rx = Math.min(n(a.rx ? 'rx' : 'ry'), w / 2)
      const ry = Math.min(n(a.ry ? 'ry' : 'rx'), h / 2)
      if (!rx) return `M${x} ${y}h${w}v${h}h${-w}z`
      return [
        `M${x + rx} ${y}h${w - 2 * rx}${arc(rx, ry, rx, ry)}`,
        `v${h - 2 * ry}${arc(rx, ry, -rx, ry)}`,
        `h${2 * rx - w}${arc(rx, ry, -rx, -ry)}`,
        `v${2 * ry - h}${arc(rx, ry, rx, -ry)}z`,
      ].join('')
    }
    case 'line':
      return `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`
    case 'polyline':
      return `M${a.points}`
    default:
      throw new Error(`Lucide has a new shape: ${tag}`)
  }
}

/** Search words, without those that only begin another. */
function toWords(name: string, tags: string[]) {
  const words = [...new Set(tags.join(' ').toLowerCase().split(/\s+/))]
  const inName = name.split('-')
  const all = [...words, ...inName]
  return words
    .filter((word) => !inName.includes(word))
    .filter((word) => !all.some((o) => o !== word && o.startsWith(word)))
    .join(' ')
}

/**
 * Lucide's two data files, about 900 KB, as one string: a line for each icon
 * with its name, search words and drawing. A string costs nothing to parse.
 */
export function iconCatalog(): Plugin {
  return {
    name: 'icon-catalog',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return
      const nodes = require('lucide-static/icon-nodes.json') as Record<
        string,
        IconNode
      >
      const tags = require('lucide-static/tags.json') as Record<
        string,
        string[]
      >
      const lines = Object.entries(nodes).map(([name, node]) =>
        [name, toWords(name, tags[name] ?? []), node.map(toPath).join('')].join(
          '\t',
        ),
      )
      return `export default ${JSON.stringify(lines.join('\n'))}`
    },
  }
}
