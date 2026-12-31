import { hydrate, render } from 'preact'
import { Router } from 'wouter-preact'
import './index.css'
import { App } from './app.tsx'
import { I18nProvider } from './lib/i18n.tsx'
import { Provider as JotaiProvider } from 'jotai'
import { startBootLoader } from './lib/bootLoader.ts'
import { startSmoothAnchorScroll } from './lib/anchorScroll.ts'
import { stripLanguagePrefix } from './lib/routes.ts'
import { normalizePublicMenu } from './lib/backendAdapters.ts'
import { prerenderData, setPrerenderData } from './lib/prerenderData.ts'
// Side effect: registers the global phone/WhatsApp click tracking on every page.
import './lib/analytics.ts'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/newsreader/300.css'
import '@fontsource/newsreader/400.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/500.css'

const pathname = window.location.pathname

// A tab or cached HTML from a previous deploy asks for chunks that no longer
// exist (QA prod 2026-11-30: blank landing, landing-*.js 404). Reload once to
// pick up the current build; the session flag prevents a reload loop.
window.addEventListener('vite:preloadError', (event) => {
  const key = 'vc.preloadReload'
  if (sessionStorage.getItem(key) === pathname) return
  sessionStorage.setItem(key, pathname)
  event.preventDefault()
  window.location.reload()
})
const { lang } = stripLanguagePrefix(pathname)
// Coordination id: special_menu_schedule_v1
const data = prerenderData()
if (data.liveMenu) {
  const menu = normalizePublicMenu(data.liveMenu)
  setPrerenderData({ ...data, menus: { ...data.menus, [menu.id]: menu }, liveMenu: undefined })
}
const container = document.getElementById('app')!
// The gift card shell is served with a server-rendered body so a crawler never
// receives an empty <main>. That block is not part of the app tree, so it is
// dropped before hydrating instead of being diffed against the vdom.
// Coordination id: gift_cards_seo_routes_v1
container.querySelectorAll('[data-seo-ssr]').forEach((node) => node.remove())
const application = (
  <JotaiProvider>
    <I18nProvider initialLang={lang}>
      <Router base={lang === 'en' ? '/en' : ''}>
        <App />
      </Router>
    </I18nProvider>
  </JotaiProvider>
)

if (container.hasChildNodes()) hydrate(application, container)
else render(application, container)

startBootLoader()
startSmoothAnchorScroll({ durationMs: 2000 })
