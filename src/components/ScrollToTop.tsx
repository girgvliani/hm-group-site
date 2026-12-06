import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Router-level scroll reset. Without this, navigating from the bottom of a
 * long page lands you mid-page on the next one.
 *
 * `behavior: 'instant'` matters: `html` sets `scroll-behavior: smooth`, so a
 * plain scrollTo would animate the whole page height on every route change.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
