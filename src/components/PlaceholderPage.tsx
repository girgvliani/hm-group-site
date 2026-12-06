import { useTranslation } from 'react-i18next'
import Container from './Container'
import DotSpinner from './DotSpinner'
import Seo from './Seo'
import { Link } from './LocaleLink'

export default function PlaceholderPage({
  title,
  description,
}: {
  title?: string
  description?: string
}) {
  const { t } = useTranslation()
  const heading = title ?? t('common.notFound.title')
  const body = description ?? t('common.notFound.description')

  return (
    <Container className="flex flex-col items-start py-32 sm:py-40">
      <Seo title={heading} description={body} />
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-bronze">
        {t('common.notFound.eyebrow')}
      </p>
      <h1 className="font-display mt-4 text-4xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl">
        {heading}
      </h1>
      <p className="mt-4 max-w-xl text-mid">{body}</p>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover"
        >
          {t('common.notFound.backHome')}
          <DotSpinner size={16} />
        </Link>
        <Link
          to="/categories"
          className="rounded-full border border-ink px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-paper-dim"
        >
          {t('common.nav.catalogue')}
        </Link>
      </div>
    </Container>
  )
}
