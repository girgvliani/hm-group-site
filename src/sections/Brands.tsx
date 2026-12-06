import { useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import Container from '../components/Container'
import SectionHeading from '../components/SectionHeading'
import { brands, type Brand } from '../data/brands'

// Blank white cells that complete the last grid row at each breakpoint
// (2 / 3 / 4 columns), so the gap-px divider colour doesn't show as grey blocks.
function fillers(count: number): string[] {
  const missing = (cols: number) => (cols - (count % cols)) % cols
  const [base, sm, lg] = [missing(2), missing(3), missing(4)]
  // Literal class names: Tailwind only generates classes it can find verbatim.
  return Array.from({ length: Math.max(base, sm, lg) }, (_, i) =>
    [i < base ? 'block' : 'hidden', i < sm ? 'sm:block' : 'sm:hidden', i < lg ? 'lg:block' : 'lg:hidden'].join(' '),
  )
}

const logoClass =
  'max-h-full max-w-full object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0'

/**
 * A logo tile that opens the manufacturer's site in a new tab. The copy of the
 * strip that exists only for the seamless loop is hidden from screen readers and
 * skipped by the Tab key, so every brand is announced and focusable once.
 */
function BrandLink({ brand, duplicate = false, lazy = false }: { brand: Brand; duplicate?: boolean; lazy?: boolean }) {
  return (
    <a
      href={brand.url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={duplicate ? -1 : undefined}
      className="flex h-full w-full items-center justify-center p-6 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink sm:p-8"
    >
      <img src={brand.logo} alt={duplicate ? '' : brand.name} loading={lazy ? 'lazy' : undefined} className={logoClass} />
    </a>
  )
}

// About 3 s per logo: slow enough to read each name as it passes.
const SECONDS_PER_LOGO = 3
const EDGE_FADE = 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)'

/**
 * The logos scroll sideways on their own (TSK-12). The list is rendered twice
 * and the strip moves by exactly half its width, so the loop has no seam.
 * It pauses on hover / keyboard focus (CSS). Visitors with "reduce motion" switched on
 * get the static grid instead, so no logo is ever out of reach.
 */
function Marquee({ items }: { items: Brand[] }) {
  return (
    <div className="mt-10 sm:mt-16">
      <div className="overflow-hidden border-y border-line bg-white" style={{ maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }}>
        <ul
          className="animate-marquee flex w-max"
          style={{ animationDuration: `${items.length * SECONDS_PER_LOGO}s` }}
        >
          {[0, 1].map((copy) =>
            items.map((brand) => (
              <li
                key={`${copy}-${brand.name}`}
                aria-hidden={copy === 1 ? true : undefined}
                className="group h-28 w-44 shrink-0 border-r border-line sm:h-32 sm:w-56"
              >
                {/* Not lazy: most of the strip starts outside the viewport and only slides in (see TODO A8). */}
                <BrandLink brand={brand} duplicate={copy === 1} />
              </li>
            )),
          )}
        </ul>
      </div>
    </div>
  )
}

function Grid({ items }: { items: Brand[] }) {
  return (
    <Container>
      <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:mt-16 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((brand) => (
          <li key={brand.name} className="group h-28 bg-white sm:h-32">
            <BrandLink brand={brand} lazy />
          </li>
        ))}
        {fillers(items.length).map((className, i) => (
          <li key={`filler-${i}`} aria-hidden="true" className={`bg-white ${className}`} />
        ))}
      </ul>
    </Container>
  )
}

export default function Brands() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()

  return (
    <section id="brands" className="scroll-mt-24 border-t border-line bg-paper py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow={t('sections.brands.eyebrow')}
          title={t('sections.brands.title')}
          description={t('sections.brands.description')}
        />
      </Container>

      {reduceMotion ? <Grid items={brands} /> : <Marquee items={brands} />}
    </section>
  )
}
