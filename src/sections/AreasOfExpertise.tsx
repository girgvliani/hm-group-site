import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import { expertiseAreas, type ExpertiseArea } from '../data/expertise'

function ExpertisePanel({
  area,
  index,
  heading,
}: {
  area: ExpertiseArea
  index: number
  heading?: string
}) {
  const { t } = useTranslation()

  return (
    // The fade is triggered by the panel itself coming into view, not by the text:
    // the text sits at the bottom of a sticky full-height panel, so watching it
    // only fired once the panel had already filled the screen, and by then the
    // next panel was sliding over it (texts looked missing on the first scroll).
    <motion.div
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      className="relative flex min-h-[520px] flex-col overflow-hidden lg:sticky lg:top-0 lg:h-svh lg:min-h-[560px]"
    >
      <img
        src={area.image}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-deep/70 via-deep/45 to-deep/55" />

      {heading ? (
        <Container className="relative pt-24 text-center sm:pt-28">
          <h2 className="font-display text-3xl font-medium tracking-tight text-paper sm:text-4xl md:text-5xl">
            {heading}
          </h2>
        </Container>
      ) : null}

      <motion.div
        variants={{ hidden: { opacity: 0, y: 40 }, shown: { opacity: 1, y: 0 } }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative flex w-full flex-1 items-center justify-center py-16"
      >
        {/* Centred on the photo: number, then the title and its line. */}
        <Container className="flex flex-col items-center text-center">
          <span className="font-display text-5xl font-medium text-paper/40 sm:text-6xl md:text-7xl">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="font-display mt-3 text-2xl font-medium text-paper sm:text-3xl md:text-4xl">
            {t(`content.expertise.${area.slug}.title`, { defaultValue: area.title })}
          </h3>
          <p className="mt-3 max-w-md text-paper/80">
            {t(`content.expertise.${area.slug}.description`, { defaultValue: area.description })}
          </p>
        </Container>
      </motion.div>
    </motion.div>
  )
}

export default function AreasOfExpertise() {
  const { t } = useTranslation()

  return (
    <section className="relative">
      {expertiseAreas.map((area, i) => (
        <ExpertisePanel
          key={area.slug}
          area={area}
          index={i}
          heading={i === 0 ? t('sections.expertise.heading') : undefined}
        />
      ))}
    </section>
  )
}
