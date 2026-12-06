import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { SUPPORTED_LANGUAGES, swapLanguageInPath, DEFAULT_LANGUAGE } from '../i18n'
import { useLocale } from '../hooks/useLocale'

export const SITE_NAME = 'HM Group'
export const SITE_URL = 'https://hm-group.ge'

const OG_LOCALE: Record<string, string> = { en: 'en_US', ka: 'ka_GE' }

/**
 * Per-route metadata. React 19 hoists <title>/<meta>/<link> to <head> on its
 * own, so no helmet dependency.
 *
 * Caveat worth knowing: this is a client-rendered SPA, so social scrapers
 * that don't execute JS only ever see the static defaults in index.html.
 * These tags are what browsers and JS-executing crawlers (Google) read.
 */
export default function Seo({
  title,
  description,
  image,
}: {
  title?: string
  description: string
  image?: string
}) {
  const { pathname } = useLocation()
  const language = useLocale()
  const { t } = useTranslation()

  const fullTitle = title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — ${t('common.meta.tagline')}`
  const url = `${SITE_URL}${pathname}`
  const img = `${SITE_URL}${image ?? '/og-image.jpg'}`

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />

      {/* Tell search engines the two locales are the same page, not duplicates. */}
      {SUPPORTED_LANGUAGES.map((lng) => (
        <link
          key={lng}
          rel="alternate"
          hrefLang={lng}
          href={`${SITE_URL}${swapLanguageInPath(pathname, lng)}`}
        />
      ))}
      <link
        rel="alternate"
        hrefLang="x-default"
        href={`${SITE_URL}${swapLanguageInPath(pathname, DEFAULT_LANGUAGE)}`}
      />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={OG_LOCALE[language] ?? 'en_US'} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
    </>
  )
}
