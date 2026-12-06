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

export default function Systems() {
  const { t } = useTranslation()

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

      <Container className="mt-10 sm:mt-14">
        <div className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {SYSTEM_KEYS.map((key, i) => (
            <Link
              key={key}
              to={`/categories/${CATEGORY[key]}`}
              className="group flex flex-col bg-paper p-6 transition-colors duration-200 ease-out hover:bg-ink focus-visible:bg-ink focus-visible:outline-offset-[-4px] focus-visible:outline-accent sm:p-8"
            >
              <span className="font-display text-sm font-semibold text-bronze transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="font-display mt-3 text-xl font-medium leading-snug text-ink transition-colors duration-200 group-hover:text-paper group-focus-visible:text-paper">
                {t(`home.systems.items.${key}.title`)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-mid transition-colors duration-200 group-hover:text-on-dark-mid group-focus-visible:text-on-dark-mid">
                {t(`home.systems.items.${key}.description`)}
              </p>
            </Link>
          ))}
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
