import { useTranslation } from 'react-i18next'
import Logo from './Logo'
import { NavLink } from './LocaleLink'
import { contact } from '../data/contact'

const siteIndex = [
  { to: '/', key: 'common.nav.home' },
  { to: '/categories', key: 'common.nav.catalogue' },
  { to: '/projects', key: 'common.nav.projects' },
  { to: '/studio', key: 'common.nav.studio' },
  { to: '/contact', key: 'common.nav.contact' },
]

const legal = ['common.footer.privacy', 'common.footer.terms', 'common.footer.cookies']

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light className="h-12" />
            <p className="mt-4 max-w-xs text-sm text-ft-small">
              {t('common.footer.blurb')}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">{t('common.footer.siteIndex')}</p>
            <ul className="mt-4 space-y-2 text-sm text-ft-link">
              {siteIndex.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className="transition-colors hover:text-accent hover:underline hover:decoration-accent hover:underline-offset-4">
                    {t(item.key)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">{t('common.footer.legal')}</p>
            <ul className="mt-4 space-y-2 text-sm text-ft-link">
              {legal.map((item) => (
                <li key={item} className="cursor-default">
                  {t(item)}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">{t('common.footer.getInTouch')}</p>
            <ul className="mt-4 space-y-2 text-sm text-ft-link">
              <li>
                <a href={contact.emailHref} className="transition-colors hover:text-accent hover:underline hover:decoration-accent hover:underline-offset-4">{contact.email}</a>
              </li>
              <li>
                <a href={contact.phoneHref} className="transition-colors hover:text-accent hover:underline hover:decoration-accent hover:underline-offset-4">{contact.phone}</a>
              </li>
              <li>{t('common.footer.address')}</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-line-dark pt-6 text-xs text-ft-small sm:flex-row sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {t('common.brand')}. {t('common.footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  )
}
