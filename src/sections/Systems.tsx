import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import DotSpinner from '../components/DotSpinner'
import { Link } from '../components/LocaleLink'
import { SYSTEM_KEYS } from '../data/systems'

// Each box opens its catalogue category (01-06 aluminium, 07 PVC, 08-09 accessories).
const CATEGORY: Record<(typeof SYSTEM_KEYS)[number], string> = {
  'facade-glazing': 'aluminium',
  'glass-balconies': 'aluminium',
  'sliding-systems': 'aluminium',
  railings: 'aluminium',
  'automatic-doors': 'aluminium',
  'aluminium-profiles': 'aluminium',
  'pvc-profiles': 'pvc',
  accessories: 'accessories',
  'doors-and-panels': 'accessories',
}

type SystemKey = (typeof SYSTEM_KEYS)[number]

function SystemCard({ systemKey, index, className = '' }: { systemKey: SystemKey; index: number; className?: string }) {
  const { t } = useTranslation()
  return (
    <Link
      to={`/categories/${CATEGORY[systemKey]}`}
      className={`group flex flex-col bg-paper p-6 transition-colors duration-200 ease-out hover:bg-ink focus-visible:bg-ink focus-visible:outline-offset-[-4px] focus-visible:outline-accent sm:p-8 ${className}`}
    >
      <span className="font-display text-sm font-semibold text-bronze transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent">
        {String(index + 1).padStart(2, '0')}
      </span>
      <h3 className="font-display mt-3 text-xl font-medium leading-snug text-ink transition-colors duration-200 group-hover:text-paper group-focus-visible:text-paper">
        {t(`home.systems.items.${systemKey}.title`)}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-mid transition-colors duration-200 group-hover:text-on-dark-mid group-focus-visible:text-on-dark-mid">
        {t(`home.systems.items.${systemKey}.description`)}
      </p>
    </Link>
  )
}

// Phones: two boxes per slide, swiped sideways (native scroll snap), dots below.
const PAGES: SystemKey[][] = []
for (let i = 0; i < SYSTEM_KEYS.length; i += 2) PAGES.push(SYSTEM_KEYS.slice(i, i + 2))

function SystemsCarousel() {
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const onScroll = () => {
    const el = track.current
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth))
  }
  const goTo = (page: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: page * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="sm:hidden">
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {PAGES.map((keys, page) => (
          <div key={page} className="w-full shrink-0 snap-start px-6">
            <div className="grid h-full auto-rows-fr gap-px overflow-hidden border border-line bg-line">
              {keys.map((key) => (
                <SystemCard key={key} systemKey={key} index={SYSTEM_KEYS.indexOf(key)} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-2">
        {PAGES.map((_, page) => (
          <button
            key={page}
            type="button"
            onClick={() => goTo(page)}
            aria-label={`${page + 1} / ${PAGES.length}`}
            aria-current={page === active}
            className={`h-2.5 rounded-full transition-all duration-200 ${page === active ? 'w-7 bg-bronze' : 'w-2.5 bg-ink/20 hover:bg-ink/40'}`}
          />
        ))}
      </div>
    </div>
  )
}

export default function Systems() {
  const { t } = useTranslation()
  // Tablet/desktop: the first row only, "See more" opens the rest.
  const [open, setOpen] = useState(false)

  return (
    <section id="systems" className="scroll-mt-24 border-t border-line bg-paper-dim py-16 sm:py-24">
      <Container>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-bronze">
          {t('home.systems.eyebrow')}
        </p>
        <h2 className="font-display mt-3 max-w-2xl text-3xl font-medium leading-[1.05] tracking-tight text-ink sm:text-4xl md:text-5xl">
          {t('home.systems.title')}
        </h2>
        <p className="mt-4 max-w-2xl text-mid">{t('home.hero.select')}</p>
      </Container>

      <div className="mt-10 sm:mt-0">
        <SystemsCarousel />
      </div>

      <Container className="hidden sm:mt-14 sm:block">
        <div
          id="systems-grid"
          className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3"
        >
          {SYSTEM_KEYS.map((key, i) => (
            <SystemCard
              key={key}
              systemKey={key}
              index={i}
              // Closed: one row, 2 boxes on tablets and 3 on desktops.
              className={open ? (i >= 3 ? 'motion-safe:animate-[systems-in_0.35s_ease-out]' : '') : i >= 3 ? 'hidden' : i === 2 ? 'hidden lg:flex' : ''}
            />
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="systems-grid"
            className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-accent"
          >
            {t(open ? 'home.systems.less' : 'home.systems.more')}
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              aria-hidden="true"
              className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            >
              <path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </Container>

      <Container className="mt-12">
        <p className="max-w-3xl text-lg leading-relaxed text-ink">{t('home.closing.text')}</p>

        <Link
          to="/contact"
          className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover"
        >
          {t('home.closing.ctaLabel')}
          <DotSpinner size={16} />
        </Link>
      </Container>
    </section>
  )
}
