import Container from './Container'

export default function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <section className="border-b border-line bg-paper-dim pt-32 pb-12 sm:pt-40 sm:pb-16">
      <Container>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-bronze">{eyebrow}</p>
        <h1 className="font-display mt-4 max-w-3xl text-4xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
          {title}
        </h1>
        {description ? <p className="mt-4 max-w-xl text-base text-mid sm:text-lg">{description}</p> : null}
      </Container>
    </section>
  )
}
