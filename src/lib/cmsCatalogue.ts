import { useSyncExternalStore } from 'react'
import { CMS_URL } from './cmsTexts'

/**
 * Catalogue categories and products edited in the CMS (Catalogue group).
 * Loaded from GET {VITE_CMS_URL}/api/catalogue and cached in localStorage like
 * the texts. `null` means "no CMS data": the catalogue page then shows the
 * built-in catalogue from src/data/categories.ts.
 */
export type Localized = { en?: string | null; ka?: string | null }

export interface CmsCategory {
  id: number | string
  slug: string
  name: Localized
}

export interface CmsProduct {
  id: number | string
  category: string
  title: Localized
  description: Localized
  fit: 'cover' | 'contain'
  image: { full?: string; card?: string; width?: number | null; height?: number | null } | null
}

export interface CmsCatalogue {
  categories: CmsCategory[]
  products: CmsProduct[]
}

const CACHE_KEY = 'hm-cms-catalogue'

let current: CmsCatalogue | null = null
const listeners = new Set<() => void>()

function isCatalogue(value: unknown): value is CmsCatalogue {
  const v = value as CmsCatalogue | null
  return !!v && Array.isArray(v.categories) && Array.isArray(v.products) && v.categories.length > 0
}

export function setCatalogue(next: CmsCatalogue | null) {
  current = next
  listeners.forEach((listener) => listener())
}

export function getCatalogue(): CmsCatalogue | null {
  return current
}

export function useCmsCatalogue(): CmsCatalogue | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => current,
  )
}

/** Text in the page language, falling back to the other language. */
export function pick(value: Localized | undefined, lng: string): string {
  if (!value) return ''
  const own = lng === 'ka' ? value.ka : value.en
  return (own && own.trim()) || value.en || value.ka || ''
}

export async function fetchCatalogue(): Promise<void> {
  const res = await fetch(`${CMS_URL}/api/catalogue`, { credentials: 'omit' })
  if (!res.ok) throw new Error(`CMS ${res.status}`)
  const data = (await res.json()) as unknown
  if (!isCatalogue(data)) return
  setCatalogue(data)
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    /* no cache: fine */
  }
}

/** Same contract as loadCmsTexts: resolves when it is time to render. */
export function loadCmsCatalogue(timeoutMs: number): Promise<void> {
  if (!CMS_URL) return Promise.resolve()
  let cached: unknown = null
  try {
    cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
  } catch {
    cached = null
  }
  const request = fetchCatalogue().catch(() => {
    /* CMS unreachable: keep the built-in or cached catalogue */
  })
  if (isCatalogue(cached)) {
    setCatalogue(cached)
    return Promise.resolve()
  }
  return Promise.race([request, new Promise<void>((resolve) => setTimeout(resolve, timeoutMs))])
}
