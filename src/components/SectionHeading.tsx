export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
}: {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
}) {
  const alignClass = align === 'center' ? 'mx-auto items-center text-center' : 'items-start text-left'
  const titleColor = tone === 'dark' ? 'text-paper' : 'text-ink'
  const mutedColor = tone === 'dark' ? 'text-on-dark-mid' : 'text-mid'
  // Eyebrows: bronze on light grounds (orange fails contrast there), orange on navy.
  const eyebrowColor = tone === 'dark' ? 'text-accent' : 'text-bronze'

  return (
    <div className={`flex max-w-2xl flex-col ${alignClass}`}>
      {eyebrow ? (
        <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${eyebrowColor}`}>{eyebrow}</p>
      ) : null}
      <h2 className={`font-display mt-3 text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl ${titleColor}`}>
        {title}
      </h2>
      {description ? <p className={`mt-4 text-lg leading-relaxed ${mutedColor}`}>{description}</p> : null}
    </div>
  )
}
