import { useCallback, useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import DotSpinner from '../components/DotSpinner'
import towerCoastalSunset from '../assets/images/tower-coastal-sunset.jpg'
import towerHillside from '../assets/images/tower-hillside.jpg'
import hotelRamadaSkyline from '../assets/images/hotel-ramada-skyline.jpg'
import towerGlassCanyon from '../assets/images/tower-glass-canyon.jpg'

const slides = [towerCoastalSunset, towerHillside, hotelRamadaSkyline, towerGlassCanyon]
const SLIDE_DURATION = 5500

export default function Hero() {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)
  // null = follow the OS preference; true/false = the visitor overrode it with
  // the button, which must win either way or the control is dead for anyone
  // browsing with reduced motion on.
  const [paused, setPaused] = useState<boolean | null>(null)
  const reduceMotion = useReducedMotion()

  // Slides sit in the viewport behind opacity:0, so neither `lazy` nor a low
  // fetch priority keeps them off the initial load. Mount the current slide
  // plus the next one only, and never unmount what has already loaded, so the
  // crossfade always has its target ready without fetching all four up front.
  // (Deferring to window.load does nothing here: in an SPA it fires before
  // React has rendered.)
  const [loadedUpTo, setLoadedUpTo] = useState(1)

  const goTo = useCallback((i: number) => {
    setActive(i)
    setLoadedUpTo((max) => Math.max(max, Math.min(i + 1, slides.length - 1)))
  }, [])

  const autoplay = paused === null ? !reduceMotion : !paused

  // setTimeout keyed on `active` rather than a single interval: advancing by
  // hand then restarts the full dwell time instead of inheriting a part-spent
  // tick.
  useEffect(() => {
    if (!autoplay) return
    const id = setTimeout(() => goTo((active + 1) % slides.length), SLIDE_DURATION)
    return () => clearTimeout(id)
  }, [autoplay, active, goTo])

  return (
    <section className="relative h-svh min-h-[600px] w-full overflow-hidden bg-deep">
      {slides.map((src, i) =>
        i <= loadedUpTo ? (
          <img
            key={src}
            src={src}
            alt=""
            fetchPriority={i === 0 ? 'high' : 'low'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              i === active ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : null,
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/20 to-deep/10" />

      <div className="relative flex h-full flex-col justify-end px-6 pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex items-center gap-4">
            <div className="flex flex-1 gap-2">
              {slides.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={t('common.carousel.goToSlide', { n: i + 1, total: slides.length })}
                  aria-current={i === active}
                  className="group h-6 flex-1 cursor-pointer"
                >
                  <span className="block h-0.5 w-full overflow-hidden bg-paper/30 transition-colors group-hover:bg-paper/60">
                    <span
                      className={`block h-full bg-paper transition-transform duration-500 ${
                        i === active ? 'translate-x-0' : '-translate-x-full'
                      }`}
                    />
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPaused(autoplay)}
              aria-pressed={!autoplay}
              className="shrink-0 rounded-full border border-paper/40 px-4 py-1.5 text-xs font-semibold text-paper transition-colors hover:border-paper"
            >
              {autoplay ? t('common.carousel.pause') : t('common.carousel.play')}
            </button>
          </div>

          <div className="mt-6 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-2">
            <h1 className="font-headline text-2xl leading-snug font-medium text-paper sm:text-3xl">
              {t('home.hero.headline')}
            </h1>
            <p className="text-base leading-relaxed text-paper/70">
              {t('home.hero.intro')}
            </p>
          </div>

          <a
            href="#systems"
            className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover"
          >
            {t('common.cta.viewSystems')}
            <DotSpinner size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}
