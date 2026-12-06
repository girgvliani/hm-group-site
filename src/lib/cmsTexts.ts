import i18n from '../i18n'

/**
 * Texts edited in the HM Group CMS (hm-cms, Payload on Railway).
 *
 * The site ships with its own texts (src/locales) and only overlays what the
 * CMS returns from GET {VITE_CMS_URL}/api/site-texts ({ en: {...}, ka: {...} }
 * in the same shape). The last answer is kept in localStorage so repeat visits
 * show edited texts at once; a first visit waits at most FIRST_LOAD_TIMEOUT_MS
 * for the CMS and otherwise renders the built-in texts. With VITE_CMS_URL
 * unset, or the CMS down, the site simply keeps its built-in texts.
 */
export const CMS_URL = (import.meta.env.VITE_CMS_URL as string | undefined)?.replace(/\/$/, '')
const CACHE_KEY = 'hm-cms-texts'
export const FIRST_LOAD_TIMEOUT_MS = 1500

type Texts = Partial<Record<'en' | 'ka', Record<string, unknown>>>

export function apply(texts: Texts) {
  for (const lng of ['en', 'ka'] as const) {
    const bundle = texts[lng]
    if (bundle && typeof bundle === 'object') i18n.addResourceBundle(lng, 'translation', bundle, true, true)
  }
}

function readCache(): Texts | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as Texts) : null
  } catch {
    return null
  }
}

export async function fetchTexts(): Promise<void> {
  const res = await fetch(`${CMS_URL}/api/site-texts`, { credentials: 'omit' })
  if (!res.ok) throw new Error(`CMS ${res.status}`)
  const texts = (await res.json()) as Texts
  apply(texts)
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(texts))
  } catch {
    /* private mode or full storage: fine, just no cache */
  }
}

/** Resolves when it is time to render (cached texts applied, or the first fetch settled or timed out). */
export function loadCmsTexts(): Promise<void> {
  if (!CMS_URL) return Promise.resolve()
  const cached = readCache()
  const request = fetchTexts().catch(() => {
    /* CMS unreachable: keep the built-in or cached texts */
  })
  if (cached) {
    apply(cached)
    return Promise.resolve()
  }
  return Promise.race([request, new Promise<void>((resolve) => setTimeout(resolve, FIRST_LOAD_TIMEOUT_MS))])
}
