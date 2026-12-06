import { useMemo, useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import PageHeader from '../components/PageHeader'
import Seo from '../components/Seo'
import { NavLink } from '../components/LocaleLink'
import CatalogueThumb, { type Glyph } from '../components/CatalogueThumb'
import Lightbox from '../components/Lightbox'
import { CATEGORY_IDS, catalogueItems } from '../data/categories'
import { useLocalePath } from '../hooks/useLocale'
import { pick, useCmsCatalogue } from '../lib/cmsCatalogue'

interface Category {
  slug: string
  name: string
}

interface Card {
  key: string
  title: string
  description: string
  /** A photograph where we have one; otherwise placeholder artwork. */
  image?: string
  /** Larger version for the full-size view. */
  fullImage?: string
  fit?: 'cover' | 'contain'
  glyph?: Glyph
  category: string
}

export default function CategoriesPage() {
  const { t, i18n } = useTranslation()
  // Each category is its own URL (/categories/pvc), so it has its own title,
  // description and sitemap entry, and can be linked to directly.
  const { category } = useParams()
  const [searchParams] = useSearchParams()
  const to = useLocalePath()
  // Catalogue photos open full-size on click.
  const [enlarged, setEnlarged] = useState<Card | null>(null)
  // Categories and products edited in the CMS; the built-in catalogue when the
  // CMS is not configured or has not answered yet.
  const cms = useCmsCatalogue()
  const lng = i18n.language

  const categories = useMemo<Category[]>(
    () =>
      cms
        ? cms.categories.map((c) => ({ slug: c.slug, name: pick(c.name, lng) }))
        : CATEGORY_IDS.map((slug) => ({ slug, name: t(`catalogue.categories.${slug}`) })),
    [cms, lng, t],
  )

  // Products only. Projects have their own page (/projects).
  const cards = useMemo<Card[]>(
    () =>
      cms
        ? cms.products.map((p) => ({
            key: String(p.id),
            title: pick(p.title, lng),
            description: pick(p.description, lng),
            image: p.image?.card ?? p.image?.full,
            fullImage: p.image?.full ?? p.image?.card,
            fit: p.fit,
            category: p.category,
          }))
        : catalogueItems.map((item) => ({
            key: item.slug,
            title: t(`${item.i18nKey}.title`),
            description: t(`${item.i18nKey}.description`),
            image: item.image,
            fullImage: item.image,
            fit: item.fit,
            glyph: item.glyph,
            category: item.category,
          })),
    [cms, lng, t],
  )

  const isCategory = (value: string | null | undefined): value is string =>
    !!value && categories.some((c) => c.slug === value)
  const nameOf = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? ''

  const active = isCategory(category) ? category : 'all'
  const unknownCategory = category !== undefined && !isCategory(category)

  const visible = active === 'all' ? cards : cards.filter((c) => c.category === active)

  const countFor = (f: string) => (f === 'all' ? cards.length : cards.filter((c) => c.category === f).length)

  // Older links filtered with a query string (?category=projects). Projects
  // now have their own page; product categories have their own path.
  const legacyFilter = category === undefined ? searchParams.get('category') : null
  if (legacyFilter === 'projects') return <Navigate to={to('/projects')} replace />
  if (isCategory(legacyFilter)) return <Navigate to={to(`/categories/${legacyFilter}`)} replace />

  if (unknownCategory) return <Navigate to={to('/categories')} replace />

  const heading = active === 'all' ? t('pages.catalogue.title') : nameOf(active)

  return (
    <>
      <Seo title={heading} description={t('pages.catalogue.description')} />
      <PageHeader
        eyebrow={t('pages.catalogue.eyebrow')}
        title={heading}
        description={t('pages.catalogue.description')}
      />

      {/* Sticky under the fixed header so the filter stays reachable while
          scrolling a long grid. */}
      <div className="sticky top-[88px] z-30 sm:top-[96px] border-b border-line bg-paper/95 backdrop-blur-sm">
        <Container className="flex items-center gap-3 overflow-x-auto py-4">
          <span className="sr-only" id="catalogue-filter-label">
            {t('pages.catalogue.filterLabel')}
          </span>
          <div
            role="group"
            aria-labelledby="catalogue-filter-label"
            className="flex flex-nowrap items-center gap-2 sm:flex-wrap sm:gap-3"
          >
            {['all', ...categories.map((c) => c.slug)].map((option) => {
              const selected = option === active
              return (
                <NavLink
                  key={option}
                  to={option === 'all' ? '/categories' : `/categories/${option}`}
                  end
                  aria-current={selected ? 'page' : undefined}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors sm:px-5 ${
                    selected
                      ? 'border-accent bg-accent text-ink'
                      : 'border-control text-mid hover:border-ink hover:text-ink'
                  }`}
                >
                  {option === 'all' ? t('pages.catalogue.all') : nameOf(option)}
                  <span className={`ml-2 text-xs ${selected ? 'text-pill-count' : 'text-placeholder'}`}>
                    {countFor(option)}
                  </span>
                </NavLink>
              )
            })}
          </div>
        </Container>
      </div>

      <section className="bg-paper py-12 sm:py-16">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-widest text-mid">
            {t('pages.catalogue.count', { count: visible.length })}
          </p>

          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((card) => {
              const media = (
                <div className="aspect-[4/3] overflow-hidden rounded-sm bg-paper-dim">
                  {card.image ? (
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${card.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                    />
                  ) : (
                    <CatalogueThumb glyph={card.glyph ?? 'profile'} label={card.title} />
                  )}
                </div>
              )
              const body = (
                <>
                  {card.image ? (
                    <button
                      type="button"
                      onClick={() => setEnlarged(card)}
                      aria-label={t('pages.catalogue.enlarge', { title: card.title })}
                      className="block w-full cursor-zoom-in text-left"
                    >
                      {media}
                    </button>
                  ) : (
                    media
                  )}
                  <p className="mt-4 text-xs font-semibold tracking-widest text-bronze uppercase">
                    {nameOf(card.category)}
                  </p>
                  <p className="font-display mt-1 text-xl font-medium text-ink">{card.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-mid">{card.description}</p>
                </>
              )

              return (
                <div key={card.key} data-product-id={card.key} className="group block">
                  {body}
                </div>
              )
            })}
          </div>

          {visible.length === 0 ? (
            <p className="mt-12 text-mid">{t('pages.catalogue.empty')}</p>
          ) : null}
        </Container>
      </section>

      {enlarged?.fullImage ? (
        <Lightbox src={enlarged.fullImage} alt={enlarged.title} onClose={() => setEnlarged(null)} />
      ) : null}
    </>
  )
}
