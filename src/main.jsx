import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Tells the self-heal script in index.html that the app code loaded and is running.
window.__UGA_BOOTED__ = true

const rootElement = document.getElementById('root')
// The page as it was pre-rendered, kept for the first load only (see Loading in App.jsx).
if (!window.__PRERENDER__) window.__PAGE_HTML__ = { path: location.pathname, html: rootElement.querySelector('[data-page-root]')?.innerHTML || '' }
// The initial HTML is complete for crawlers. On startup Helmet takes ownership
// so static tags cannot remain alongside metadata for a different route.
// A prerendered noindex (scripts/noindex-paths.mjs) is kept, so it holds whatever Helmet adds.
document.head.querySelectorAll('title, meta[name="description"], meta[name="robots"]:not([content^="noindex"]), link[rel="canonical"], link[rel="alternate"][hreflang], meta[property^="og:"], meta[name^="twitter:"]').forEach(tag => tag.remove())
rootElement.dataset.appBuild = '2026-09-21-seo-prerender'
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Once the page has settled: the cookie-consent bar (first visit only). Session recording was
// switched off on 2.12.2026 (owner's decision); old replays stay viewable at /admin/recordings.
const afterLoad = () => (window.requestIdleCallback || setTimeout)(() => {
  void import('./utils/consentBanner.js').then(({ showConsentBanner }) => {
    if (!window.__PRERENDER__ && !window.__EMBED__ && !navigator.webdriver) showConsentBanner()
  }).catch(() => {})
})
if (document.readyState === 'complete') afterLoad()
else addEventListener('load', afterLoad, { once: true })
