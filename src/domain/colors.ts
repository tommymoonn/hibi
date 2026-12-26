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
export const colorValue = (color: TrackerColor) =>
  typeof color === 'number'
    ? `oklch(0.79 0.125 ${color})`
    : presets[color].value

export const colorHue = (color: TrackerColor) =>
  typeof color === 'number' ? color : presets[color].hue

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
