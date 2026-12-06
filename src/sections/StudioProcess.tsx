import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import glassBalconies from '../assets/images/glass-balconies.jpg'

export default function StudioProcess() {
  const { t } = useTranslation()

  return (
    <section className="bg-ink text-paper">
      <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[0.9fr_1fr] lg:gap-16">
        <div className="aspect-[4/3] overflow-hidden rounded-sm shadow-[0_25px_60px_-20px_rgba(0,0,0,0.5)]">
          <img
            src={glassBalconies}
            alt={t('sections.studioProcess.imageAlt')}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="grid gap-10 sm:grid-cols-2">
          <p className="text-lg leading-relaxed text-paper/80">{t('sections.studioProcess.p1')}</p>
          <p className="text-lg leading-relaxed text-paper/80">{t('sections.studioProcess.p2')}</p>
        </div>
      </Container>
    </section>
  )
}
