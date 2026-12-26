const presets = {
  red: { value: '#ff8080', hue: 22 },
  orange: { value: '#ff956b', hue: 45 },
  sand: { value: '#d9b78f', hue: 68 },
  yellow: { value: '#edc35a', hue: 87 },
  lime: { value: '#b4d66b', hue: 122 },
  green: { value: '#73d1ab', hue: 162 },
  teal: { value: '#62d0c8', hue: 186 },
  sky: { value: '#74c8f2', hue: 226 },
  blue: { value: '#8eb2ff', hue: 265 },
  indigo: { value: '#a3a6ff', hue: 283 },
  violet: { value: '#bba3ff', hue: 293 },
  orchid: { value: '#e295ee', hue: 322 },
  pink: { value: '#ff98bb', hue: 358 },
  silver: { value: '#c9ccd6', hue: 280 },
} as const

export type PresetColor = keyof typeof presets

/** A preset, or the hue of a custom colour from 0 to 359. */
export type TrackerColor = PresetColor | number

export const presetColors = Object.keys(presets) as PresetColor[]

/**
 * A custom colour is only a hue. Lightness and strength match the presets, so
 * any choice stays readable and at home next to them.
 */
const customColor = (hue: number) =>
  `light-dark(oklch(0.56 0.15 ${hue}), oklch(0.79 0.125 ${hue}))`

/** The presets are drawn for the dark. On light, each gets a deeper self. */
export function colorValue(color: TrackerColor) {
  if (typeof color === 'number') return customColor(color)
  // A newer version may know more colours.
  const { value } = presets[color] ?? presets.silver
  return `light-dark(oklch(from ${value} 0.56 calc(c * 1.3) h), ${value})`
}

/** Every custom colour in order, for a slider's track. */
export const hueTrack = `linear-gradient(90deg in oklch longer hue, ${customColor(0)}, ${customColor(359.9)})`

export const colorHue = (color: TrackerColor) =>
  typeof color === 'number' ? color : (presets[color] ?? presets.silver).hue

/** The order new trackers are coloured in, so that neighbours stay distinct. */
const rotation: PresetColor[] = [
  'orange',
  'green',
  'yellow',
  'blue',
  'pink',
  'violet',
  'sky',
  'lime',
  'orchid',
  'red',
  'teal',
  'indigo',
  'sand',
  'silver',
]

export const nextColor = (used: TrackerColor[]): PresetColor =>
  rotation.find((color) => !used.includes(color)) ??
  rotation[used.length % rotation.length]!
