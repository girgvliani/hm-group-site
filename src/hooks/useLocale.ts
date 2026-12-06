import { useLocation } from 'react-router-dom'
import { DEFAULT_LANGUAGE, languageFromPath, localePath, type Language } from '../i18n'

/**
 * The locale the current URL is in. Read from the path rather than from
 * i18next so it is correct even in components rendered outside the routes
 * (Header and Footer sit above <Routes> in App).
 */
export function useLocale(): Language {
  const { pathname } = useLocation()
  return languageFromPath(pathname) ?? DEFAULT_LANGUAGE
}

/** Build a locale-prefixed href without rendering a link. */
export function useLocalePath(): (to: string) => string {
  const language = useLocale()
  return (to: string) => localePath(language, to)
}
