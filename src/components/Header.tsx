import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import DotSpinner from './DotSpinner'
import LanguageSwitcher from './LanguageSwitcher'
import Logo from './Logo'
import { NavLink } from './LocaleLink'

const mainNav = [
  { to: '/categories', key: 'common.nav.catalogue' },
  { to: '/projects', key: 'common.nav.projects' },
  { to: '/studio', key: 'common.nav.studio' },
]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const { t } = useTranslation()

  // Only these routes put the nav over a photo, and only there is the
  // darkening scrim wanted -- applied everywhere it drew a heavy grey band
  // across the white pages.
  const overMedia =
    /^\/[a-z]{2}\/?$/.test(pathname) || /^\/[a-z]{2}\/projects\/.+/.test(pathname)

  // Past the hero the nav sits over ordinary content, so swap the scrim for a
  // solid bar rather than relying on the blend alone.
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 120)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  // Explicit colours rather than mix-blend-difference. The fixed z-50 header
  // forms its own stacking context, so the blend only ever had the scrim to
  // work against -- drop the scrim on white pages and white text blended
  // against nothing, staying white on white.
  // The mobile panel is light sand (HMG-9 direction B), so while it is open
  // the logo and toggle switch to their dark versions even over a photo.
  const onDark = overMedia && !scrolled && !menuOpen

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        menuOpen ? 'bg-paper-dim' : scrolled ? 'border-b border-line bg-paper/95 backdrop-blur-sm' : ''
      }`}
    >
      {onDark ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-deep/85 via-deep/40 to-transparent" />
      ) : null}
      <div className="relative z-50 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className={onDark ? 'text-paper' : 'text-ink'}>
          <NavLink to="/" className="block">
            <Logo light={onDark} className="h-10 sm:h-12" />
          </NavLink>
        </div>

        <nav
          className={`hidden items-center gap-8 text-sm font-medium lg:flex ${
            onDark ? 'text-paper' : 'text-ink'
          }`}
        >
          {mainNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `border-b-2 py-1.5 transition-colors ${
                  isActive
                    ? 'border-accent font-bold'
                    : onDark
                      ? 'border-transparent hover:border-paper/70'
                      : 'border-transparent hover:border-control'
                }`
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <LanguageSwitcher tone={onDark ? 'dark' : 'light'} className="hidden lg:flex" />

          <NavLink
            to="/contact"
            className="hidden items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover lg:flex"
          >
            {t('common.cta.contact')}
            <DotSpinner size={14} />
          </NavLink>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className={`flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border lg:hidden ${
              onDark ? 'border-paper/40 text-paper' : 'border-line text-ink'
            }`}
          >
            <span
              className={`block h-0.5 w-5 transition-transform ${onDark ? 'bg-paper' : 'bg-ink'} ${
                menuOpen ? 'translate-y-2 rotate-45' : ''
              }`}
            />
            <span
              className={`block h-0.5 w-5 transition-opacity ${onDark ? 'bg-paper' : 'bg-ink'} ${
                menuOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`block h-0.5 w-5 transition-transform ${onDark ? 'bg-paper' : 'bg-ink'} ${
                menuOpen ? '-translate-y-2 -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`fixed inset-x-0 top-0 z-40 flex h-svh flex-col justify-between bg-paper-dim px-6 pt-24 pb-10 text-ink transition-transform duration-300 lg:hidden ${
          menuOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'
        }`}
      >
        <nav className="flex flex-col gap-1 text-2xl font-medium">
          {mainNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className="border-b border-menu-line py-4"
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-col gap-6">
          <LanguageSwitcher tone="light" className="justify-center text-sm" />

          <NavLink
            to="/contact"
            onClick={() => setMenuOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover"
          >
            {t('common.cta.contact')}
            <DotSpinner size={14} />
          </NavLink>
        </div>
      </div>
    </header>
  )
}
