import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Link } from '../components/LocaleLink'
import Container from '../components/Container'
import { projects } from '../data/projects'
import PlaceholderPage from '../components/PlaceholderPage'
import Seo from '../components/Seo'

export default function ProjectDetailPage() {
  const { t } = useTranslation()
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)

  if (!project) {
    return <PlaceholderPage />
  }

  // Georgian falls back to the English in the data file until the client
  // supplies copy for this project.
  const name = t(`content.projects.${project.slug}.name`, { defaultValue: project.name })
  const summary = t(`content.projects.${project.slug}.summary`, { defaultValue: project.summary })
  const location = t(`content.projects.${project.slug}.location`, { defaultValue: project.location })

  return (
    <>
      <Seo title={name} description={summary} image={project.image} />
      <section className="relative h-[70svh] min-h-[420px] overflow-hidden bg-deep">
        <img
          src={project.image}
          alt={name}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/10 to-deep/30" />

        <Container className="relative flex h-full flex-col justify-end pb-12 sm:pb-16">
          <Link to="/projects" className="text-sm font-semibold text-paper/70 transition-colors hover:text-paper">
            ← {t('pages.projectDetail.backToProjects')}
          </Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-paper/60">
            {t(`pages.projects.categories.${project.type}`)} — {location} — {project.year}
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-3xl font-medium leading-[1.05] tracking-tight text-paper sm:text-5xl md:text-6xl">
            {name}
          </h1>
        </Container>
      </section>

      <section className="bg-paper py-16">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1fr]">
          <p className="text-lg leading-relaxed text-ink sm:text-xl">{summary}</p>

          <div className="rounded-sm border border-line bg-paper-dim p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-bronze">{t('pages.projectDetail.details')}</p>
            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
                <dt className="text-mid">{t('pages.projectDetail.location')}</dt>
                <dd className="font-medium text-ink">{location}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
                <dt className="text-mid">{t('pages.projectDetail.category')}</dt>
                <dd className="font-medium text-ink">{t(`pages.projects.categories.${project.type}`)}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
                <dt className="text-mid">{t('pages.projectDetail.completed')}</dt>
                <dd className="font-medium text-ink">{project.year}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
                <dt className="text-mid">{t('pages.projectDetail.systems')}</dt>
                <dd className="text-right font-medium text-ink">
                  {t(`content.projects.${project.slug}.systems`, {
                    defaultValue: project.systems.join(', '),
                  })}
                </dd>
              </div>
            </dl>
          </div>
        </Container>
      </section>

      {project.gallery && project.gallery.length > 0 && (
        <section className="bg-paper pb-16">
          <Container>
            <div className="grid gap-6 sm:grid-cols-2">
              {project.gallery.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={`${name} — ${i + 2}`}
                  loading="lazy"
                  className="aspect-[4/5] w-full rounded-sm object-cover"
                />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
