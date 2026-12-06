import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import PageHeader from '../components/PageHeader'
import AreasOfExpertise from '../sections/AreasOfExpertise'
import Seo from '../components/Seo'

const STEP_NUMBERS = ['01', '02', '03', '04'] as const

export default function StudioPage() {
  const { t } = useTranslation()

  return (
    <>
      <Seo title={t('pages.studio.title')} description={t('pages.studio.description')} />
      <PageHeader
        eyebrow={t('pages.studio.eyebrow')}
        title={t('pages.studio.title')}
        description={t('pages.studio.description')}
      />

      <section className="bg-paper py-16">
        <Container className="grid gap-16 lg:grid-cols-[1fr_1fr]">
          <p className="text-xl leading-relaxed text-ink">{t('pages.studio.intro1')}</p>
          <p className="text-lg leading-relaxed text-mid">{t('pages.studio.intro2')}</p>
        </Container>
      </section>

      <section className="border-t border-line bg-paper-dim py-16">
        <Container>
          <h2 className="font-display text-3xl font-medium tracking-tight text-ink">{t('pages.studio.processTitle')}</h2>
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {STEP_NUMBERS.map((number) => (
              <div key={number}>
                <span className="font-display text-sm font-semibold text-bronze">{number}</span>
                <h3 className="font-display mt-2 text-xl font-medium text-ink">
                  {t(`pages.studio.steps.${number}.title`)}
                </h3>
                <p className="mt-2 text-mid">{t(`pages.studio.steps.${number}.description`)}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <AreasOfExpertise />
    </>
  )
}
