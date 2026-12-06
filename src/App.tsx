import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import PlaceholderPage from './components/PlaceholderPage'
import HomePage from './pages/HomePage'
import CategoriesPage from './pages/CategoriesPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import ProjectsPage from './pages/ProjectsPage'
import StudioPage from './pages/StudioPage'
import ContactPage from './pages/ContactPage'
import { detectLanguage, isLanguage } from './i18n'

/**
 * Validates the :lng segment and keeps i18next and <html lang> in step with it.
 *
 * Anything that isn't a supported locale is treated as a locale-less URL and
 * redirected with the locale prepended, so /projects becomes /en/projects and
 * old links keep working.
 */
function LocaleGate() {
  const { lng } = useParams()
  const { pathname, search, hash } = useLocation()
  const { i18n } = useTranslation()
  const valid = isLanguage(lng)

  // Synchronous on purpose: resources are bundled, so changeLanguage resolves
  // immediately and the first paint is already in the right language. The
  // guard stops it looping when i18next notifies subscribers.
  if (valid && i18n.resolvedLanguage !== lng) {
    void i18n.changeLanguage(lng)
  }

  useEffect(() => {
    if (valid) document.documentElement.lang = lng
  }, [valid, lng])

  if (!valid) {
    return <Navigate to={`/${detectLanguage()}${pathname}${search}${hash}`} replace />
  }

  return <Outlet />
}

/** /{lng}/categories/projects/:slug -> /{lng}/projects/:slug (projects used to sit in the catalogue). */
function LegacyProjectRedirect() {
  const { lng, slug } = useParams()
  return <Navigate to={`/${lng}/projects/${slug}`} replace />
}

function App() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-paper">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Navigate to={`/${detectLanguage()}`} replace />} />

          <Route path=":lng" element={<LocaleGate />}>
            <Route index element={<HomePage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="categories/:category" element={<CategoriesPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/:slug" element={<ProjectDetailPage />} />
            <Route path="studio" element={<StudioPage />} />
            <Route path="contact" element={<ContactPage />} />

            {/* Projects were briefly a catalogue category; keep those links
                working. (?category=projects is handled in CategoriesPage.)
                Journal content was removed outright, so those URLs fall
                through to the 404 rather than being redirected somewhere
                irrelevant. */}
            <Route path="categories/projects" element={<Navigate to="../../projects" replace relative="path" />} />
            <Route path="categories/projects/:slug" element={<LegacyProjectRedirect />} />
            <Route path="*" element={<PlaceholderPage />} />
          </Route>
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
