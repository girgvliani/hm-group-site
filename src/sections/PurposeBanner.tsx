import { useTranslation } from 'react-i18next'
import { Link } from '../components/LocaleLink'
import DotSpinner from '../components/DotSpinner'
import pool from '../assets/images/residence-pool-terrace.jpg'

export default function PurposeBanner() {
  const { t } = useTranslation()

  return (
    <section className="relative flex h-[80svh] min-h-[560px] items-center justify-center overflow-hidden">
      <img src={pool} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-deep/40" />

      <div className="relative flex flex-col items-center px-6 text-center">
        <h2 className="font-display max-w-4xl text-3xl leading-[1.15] font-medium tracking-tight text-paper sm:text-4xl md:text-5xl">
          {t('home.closing.ctaSentence')}
        </h2>

        <Link
          to="/contact"
          className="mt-8 flex items-center gap-3 sm:mt-10 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover"
        >
          {t('home.closing.ctaLabel')}
          <DotSpinner size={16} />
        </Link>
      </div>
    </section>
  )
}
