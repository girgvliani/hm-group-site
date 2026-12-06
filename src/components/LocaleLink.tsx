import type { ComponentProps } from 'react'
import { Link as RouterLink, NavLink as RouterNavLink } from 'react-router-dom'
import { localePath } from '../i18n'
import { useLocale } from '../hooks/useLocale'

/**
 * Drop-in replacements for react-router's Link/NavLink that prefix the active
 * locale. Components import these instead, so no call site has to know about
 * the /en and /ka prefixes.
 */
export function Link({ to, ...rest }: ComponentProps<typeof RouterLink>) {
  const language = useLocale()
  return <RouterLink to={typeof to === 'string' ? localePath(language, to) : to} {...rest} />
}

export function NavLink({ to, ...rest }: ComponentProps<typeof RouterNavLink>) {
  const language = useLocale()
  return <RouterNavLink to={typeof to === 'string' ? localePath(language, to) : to} {...rest} />
}
