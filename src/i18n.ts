import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ka from './locales/ka.json'

export const SUPPORTED_LANGUAGES = ['en', 'ka'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

/** Used when the URL carries no usable locale and the browser gives no hint. */
export const DEFAULT_LANGUAGE: Language = 'en'

export function isLanguage(value: string | undefined | null): value is Language {
  return !!value && (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
}

/** First path segment of a URL, when it is a locale we support. */
export function languageFromPath(pathname: string): Language | null {
  const first = pathname.split('/')[1]
  return isLanguage(first) ? first : null
}

/**
 * Georgian speakers get Georgian; everyone else gets English. Only consulted
 * when the URL doesn't already say — once it does, the URL always wins, so a
 * shared link opens in the language it was shared in.
 */
export function detectLanguage(): Language {
  if (typeof navigator === 'undefined') return DEFAULT_LANGUAGE
  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const candidate of candidates) {
    if (candidate?.toLowerCase().startsWith('ka')) return 'ka'
  }
  return DEFAULT_LANGUAGE
}

/** Prefix an app-relative path with a locale. External links pass through. */
export function localePath(language: Language, to: string): string {
  if (/^[a-z]+:/i.test(to) || to.startsWith('//') || to.startsWith('#')) return to
  if (to === '/' || to === '') return `/${language}`
  return `/${language}${to.startsWith('/') ? to : `/${to}`}`
}

/** Same page, different locale — for the language switcher. */
export function swapLanguageInPath(pathname: string, language: Language): string {
  const current = languageFromPath(pathname)
  const rest = current ? pathname.slice(current.length + 1) : pathname
  return localePath(language, rest || '/')
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ka: { translation: ka },
  },
  // The real language is set from the URL before render (see main.tsx) and kept
  // in sync by LocaleGate in App.tsx.
  lng: languageFromPath(typeof window === 'undefined' ? '/' : window.location.pathname) ?? DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
  interpolation: { escapeValue: false },
  // A key left as "" in ka.json falls through to English rather than rendering
  // an empty string — this is how partially translated pages degrade.
  returnEmptyString: false,
  // Texts from the CMS arrive after start-up (src/lib/cmsTexts.ts); re-render
  // when they are added so the page shows them without a reload.
  react: { bindI18nStore: 'added' },
})

export default i18n
