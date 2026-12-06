import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import PageHeader from '../components/PageHeader'
import Seo from '../components/Seo'
import { Link } from '../components/LocaleLink'
import { projects } from '../data/projects'

/** /:lng/projects — every completed project, each linking to its own page. */
export default function ProjectsPage() {
  const { t } = useTranslation()

  return (
    <>
      <Seo title={t('pages.projectsList.title')} description={t('pages.projectsList.description')} />
      <PageHeader
        eyebrow={t('pages.projectsList.eyebrow')}
        title={t('pages.projectsList.title')}
        description={t('pages.projectsList.description')}
      />

      <section className="bg-paper py-12 sm:py-16">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-widest text-mid">
            {t('pages.projectsList.count', { count: projects.length })}
          </p>

          <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const name = t(`content.projects.${project.slug}.name`, { defaultValue: project.name })
              const location = t(`content.projects.${project.slug}.location`, { defaultValue: project.location })
              const meta = [location, project.year].filter(Boolean).join(' · ')

              return (
                <li key={project.slug}>
                  <Link to={`/projects/${project.slug}`} className="group block">
                    <div className="aspect-[4/3] overflow-hidden rounded-sm bg-paper-dim">
                      <img
                        src={project.image}
                        alt={name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    {meta ? (
                      <p className="mt-4 text-xs font-semibold tracking-widest text-bronze uppercase">{meta}</p>
                    ) : null}
                    <p className="font-display mt-1 text-xl font-medium text-ink">{name}</p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Container>
      </section>
    </>
  )
}
