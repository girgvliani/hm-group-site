import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import CardFan, { type FanCard } from '../components/CardFan'
import Container from '../components/Container'
import { Link } from '../components/LocaleLink'
import { projects } from '../data/projects'

// Home page "Selected work" (HMG-8): every project as a photo card in a fanned
// hand on deep navy (components/CardFan.tsx). Each card opens its project page.
// Card tile styles: .project-fan-tile in index.css.
export default function ProjectSlider() {
  const { t } = useTranslation()

  const cards = useMemo<FanCard[]>(
    () =>
      projects.map((p) => {
        const name = t(`content.projects.${p.slug}.name`, { defaultValue: p.name })
        const location = t(`content.projects.${p.slug}.location`, { defaultValue: p.location })
        return {
          to: `/projects/${p.slug}`,
          label: `${name}, ${location}, ${p.year}`,
          content: (
            <div className="project-fan-tile">
              <img src={p.image} alt="" loading="lazy" draggable={false} />
              <div className="project-fan-tile__body">
                <p className="project-fan-tile__name">{name}</p>
                <p className="project-fan-tile__meta">
                  {location} · {p.year}
                </p>
                <span className="project-fan-tile__more" aria-hidden="true">
                  {t('sections.gallery.viewProject')} →
                </span>
              </div>
            </div>
          ),
        }
      }),
    [t],
  )

  return (
    <section className="overflow-hidden bg-deep py-20 text-paper sm:py-24">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{t('sections.gallery.eyebrow')}</p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-medium leading-[1.05] tracking-tight text-paper sm:text-4xl md:text-5xl">
            {t('sections.gallery.title')}
          </h2>
        </div>
        <Link
          to="/projects"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-paper/30 px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:border-accent hover:text-accent focus-visible:outline-accent"
        >
          {t('sections.gallery.allProjects')} →
        </Link>
      </Container>

      <div className="mt-6 sm:mt-10">
        <CardFan
          cards={cards}
          labels={{
            previous: t('sections.gallery.previous'),
            next: t('sections.gallery.next'),
            position: (current, total) => t('sections.gallery.position', { current, total }),
          }}
        />
      </div>
    </section>
  )
}
