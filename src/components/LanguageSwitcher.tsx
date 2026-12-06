import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { SUPPORTED_LANGUAGES, swapLanguageInPath, type Language } from '../i18n'
import { useLocale } from '../hooks/useLocale'

const SHORT: Record<Language, string> = { en: 'EN', ka: 'KA' }

/**
 * Switches locale while staying on the same page. Uses real links rather than
 * buttons so the other language is crawlable, shareable and opens in a new tab
 * like any other link.
 *
 * `tone` follows the header, which sits on photography at the top of a page
 * and on paper once scrolled.
 */
export default function LanguageSwitcher({
  tone = 'light',
  className = '',
}: {
  tone?: 'light' | 'dark'
  className?: string
}) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const active = useLocale()

  const onDark = tone === 'dark'
  const base = onDark ? 'text-paper/60' : 'text-mid'
  const current = onDark ? 'text-paper' : 'text-ink'

  return (
    <div className={`flex items-center gap-1 text-xs font-semibold ${className}`}>
      <span className="sr-only">{t('common.language.label')}</span>
      {SUPPORTED_LANGUAGES.map((lng, i) => (
        <span key={lng} className="flex items-center gap-1">
          {i > 0 ? <span className={onDark ? 'text-paper/30' : 'text-line'}>/</span> : null}
          <Link
            to={swapLanguageInPath(pathname, lng)}
            hrefLang={lng}
            aria-current={lng === active ? 'true' : undefined}
            aria-label={t(`common.language.${lng}`)}
            className={`transition-opacity hover:opacity-70 ${lng === active ? current : base}`}
          >
            {SHORT[lng]}
          </Link>
        </span>
      ))}
    </div>
  )
}
