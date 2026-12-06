import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import './index.css'
// Must import before App so the language is set from the URL before first paint.
import './i18n'
import App from './App.tsx'
import { FIRST_LOAD_TIMEOUT_MS, loadCmsTexts } from './lib/cmsTexts'
import { loadCmsCatalogue } from './lib/cmsCatalogue'
import { startLivePreview } from './lib/livePreview'

// Remove the route-dependent fallback tags from index.html before rendering,
// so they can't sit alongside (and contradict) the ones Seo.tsx renders.
document.head.querySelectorAll('[data-static-seo]').forEach((el) => el.remove())

// Edited texts and catalogue from the CMS first (cached ones at once, a first visit waits
// briefly for the CMS), so the page doesn't flash the built-in wording.
Promise.all([loadCmsTexts(), loadCmsCatalogue(FIRST_LOAD_TIMEOUT_MS)]).finally(() => {
  // Inside the CMS editor (Live Preview): follow the edits as they are typed.
  startLivePreview()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        {/* reducedMotion="user" makes every framer-motion animation defer to the
            OS setting, matching the CSS media query in index.css. */}
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </BrowserRouter>
    </StrictMode>,
  )
})
