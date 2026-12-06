import type { Glyph } from '../components/CatalogueThumb'
import locks from '../assets/images/locks.jpg'
import hinges from '../assets/images/hinges.jpg'
import doorsAndPanels from '../assets/images/doors-and-panels.jpg'
import aluminiumProfiles from '../assets/images/aluminium-profiles.jpg'
import facadeGlazing from '../assets/images/facade-glazing.jpg'
import glassBalconies from '../assets/images/glass-balconies.jpg'
import railings from '../assets/images/railings.jpg'
import slidingSystems from '../assets/images/sliding-systems.jpg'
import pvcSliding from '../assets/images/pvc-sliding.jpg'
import automaticDoors from '../assets/images/automatic-doors.jpg'
import pvcProfiles from '../assets/images/pvc-profiles.jpg'
import pvcWindows from '../assets/images/pvc-windows.jpg'
import pvcDoors from '../assets/images/pvc-doors.jpg'
import sandwichPanels from '../assets/images/sandwich-panels.jpg'
import handles from '../assets/images/handles.jpg'
import sealsAndGaskets from '../assets/images/seals-and-gaskets.jpg'

/** Product categories only; projects have their own page (/projects). */
export const CATEGORY_IDS = ['pvc', 'aluminium', 'accessories'] as const
export type CategoryId = (typeof CATEGORY_IDS)[number]

export interface CatalogueItem {
  slug: string
  category: CategoryId
  /**
   * Translation namespace for title/description. Items that came from the
   * client's own document point at the keys the homepage already uses, so
   * their wording is stored once and stays identical in both places.
   */
  i18nKey: string
  /**
   * Placeholder artwork. Swap for a real photo (`image`) as the client sends
   * them — see CatalogueThumb for why these are drawn rather than stock.
   */
  glyph: Glyph
  image?: string
  /** 'contain' for small or portrait photos that would crop badly in the 4:3 card. */
  fit?: 'cover' | 'contain'
}

const sys = (slug: string) => `home.systems.items.${slug}`
const cat = (slug: string) => `catalogue.items.${slug}`

export const catalogueItems: CatalogueItem[] = [
  // --- Aluminium: every one of these is from the client's document ---------
  { slug: 'facade-glazing', category: 'aluminium', i18nKey: sys('facade-glazing'), glyph: 'glazing', image: facadeGlazing },
  { slug: 'glass-balconies', category: 'aluminium', i18nKey: sys('glass-balconies'), glyph: 'glazing', image: glassBalconies },
  { slug: 'sliding-systems', category: 'aluminium', i18nKey: sys('sliding-systems'), glyph: 'sliding', image: slidingSystems },
  { slug: 'railings', category: 'aluminium', i18nKey: sys('railings'), glyph: 'railing', image: railings },
  { slug: 'automatic-doors', category: 'aluminium', i18nKey: sys('automatic-doors'), glyph: 'door', image: automaticDoors },
  { slug: 'aluminium-profiles', category: 'aluminium', i18nKey: sys('aluminium-profiles'), glyph: 'profile', image: aluminiumProfiles },

  // --- PVC: one from the document, the rest await the client's product list -
  { slug: 'pvc-profiles', category: 'pvc', i18nKey: sys('pvc-profiles'), glyph: 'profile', image: pvcProfiles },
  { slug: 'pvc-windows', category: 'pvc', i18nKey: cat('pvc-windows'), glyph: 'window', image: pvcWindows },
  { slug: 'pvc-doors', category: 'pvc', i18nKey: cat('pvc-doors'), glyph: 'door', image: pvcDoors },
  { slug: 'pvc-sliding', category: 'pvc', i18nKey: cat('pvc-sliding'), glyph: 'sliding', image: pvcSliding },
  { slug: 'sandwich-panels', category: 'pvc', i18nKey: cat('sandwich-panels'), glyph: 'door', image: sandwichPanels },

  // --- Door and window accessories -----------------------------------------
  { slug: 'doors-and-panels', category: 'accessories', i18nKey: sys('doors-and-panels'), glyph: 'door', image: doorsAndPanels },
  { slug: 'handles', category: 'accessories', i18nKey: cat('handles'), glyph: 'hardware', image: handles, fit: 'contain' },
  { slug: 'hinges', category: 'accessories', i18nKey: cat('hinges'), glyph: 'hardware', image: hinges },
  { slug: 'locks', category: 'accessories', i18nKey: cat('locks'), glyph: 'hardware', image: locks },
  { slug: 'seals-and-gaskets', category: 'accessories', i18nKey: cat('seals-and-gaskets'), glyph: 'profile', image: sealsAndGaskets },
]

/** Slugs whose copy still has to come from the client. */
export const PENDING_ITEM_SLUGS = [
  'pvc-windows',
  'pvc-doors',
  'pvc-sliding',
  'sandwich-panels',
  'handles',
  'hinges',
  'locks',
  'seals-and-gaskets',
] as const
