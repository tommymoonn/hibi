import {
  Bed,
  BookOpen,
  Bookmark,
  Brain,
  Briefcase,
  Camera,
  Code,
  Coffee,
  Dumbbell,
  EighthNotes,
  GraduationCap,
  HeartPulse,
  House,
  type IconNode,
  Layers,
  Leaf,
  Moon,
  Palette,
  PawPrint,
  Pencil,
  PersonCycling,
  Plane,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Users,
  Utensils,
  Wallet,
} from 'lucide'

/** A tracker keeps its icon's drawing, so it never waits for the catalogue. */
export interface TrackerIcon {
  name: string
  node: IconNode
}

/** Shown first in the picker, and there before the catalogue has loaded. */
export const starterIcons: TrackerIcon[] = [
  { name: 'heart-pulse', node: HeartPulse },
  { name: 'dumbbell', node: Dumbbell },
  { name: 'brain', node: Brain },
  { name: 'book-open', node: BookOpen },
  { name: 'pencil', node: Pencil },
  { name: 'palette', node: Palette },
  { name: 'eighth-notes', node: EighthNotes },
  { name: 'camera', node: Camera },
  { name: 'house', node: House },
  { name: 'sprout', node: Sprout },
  { name: 'leaf', node: Leaf },
  { name: 'utensils', node: Utensils },
  { name: 'coffee', node: Coffee },
  { name: 'bed', node: Bed },
  { name: 'sun', node: Sun },
  { name: 'moon', node: Moon },
  { name: 'wallet', node: Wallet },
  { name: 'briefcase', node: Briefcase },
  { name: 'code', node: Code },
  { name: 'graduation-cap', node: GraduationCap },
  { name: 'users', node: Users },
  { name: 'paw-print', node: PawPrint },
  { name: 'person-cycling', node: PersonCycling },
  { name: 'plane', node: Plane },
  { name: 'star', node: Star },
  { name: 'sparkles', node: Sparkles },
  { name: 'bookmark', node: Bookmark },
  { name: 'layers', node: Layers },
]

/** Beginnings of words that suggest an icon. The first match wins. */
const hints: [icon: string, words: string][] = [
  ['heart-pulse', 'body|health|fit'],
  ['dumbbell', 'gym|sport|train|exercise'],
  ['brain', 'head|mind|learn|think'],
  ['pencil', 'studio|art|draw|creat|write|craft'],
  ['house', 'house|home|clean|chore'],
  ['sprout', 'garden|plant|grow'],
  ['wallet', 'money|financ|save|budget'],
  ['briefcase', 'work|job|career|business'],
  ['book-open', 'read|book'],
  ['eighth-notes', 'music|guitar|piano|sing'],
  ['users', 'famil|friend|people|social'],
  ['utensils', 'food|cook|eat|diet'],
  ['bed', 'sleep|rest|bed'],
  ['sun', 'morning'],
  ['moon', 'evening|night'],
  ['graduation-cap', 'study|school|uni|course'],
  ['code', 'code|dev|program'],
  ['paw-print', 'dog|cat|pet'],
  ['plane', 'travel|trip'],
  ['person-cycling', 'bike|cycl'],
  ['coffee', 'coffee'],
  ['star', 'everyday'],
]

/** Picks an icon from a tracker's name. */
export function guessIcon(trackerName: string): TrackerIcon {
  const name =
    hints.find(([, words]) =>
      new RegExp(`\\b(${words})`, 'i').test(trackerName),
    )?.[0] ?? 'bookmark'
  return starterIcons.find((icon) => icon.name === name)!
}
