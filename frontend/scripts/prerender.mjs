import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { geoManifest, llmsFiles, markdownDocument, markdownPath } from './lib/public-geo.mjs'
import { EDITORIAL_LASTMOD } from './lib/editorial-lastmod.mjs'

const dist = new URL('../dist/', import.meta.url).pathname
const repository = new URL('../../', import.meta.url).pathname
const ssr = await import('../dist-ssr/ssr.js')
const apiOrigin = (process.env.VITE_PRERENDER_API_ORIGIN || 'https://www.alqueriavillacarmen.com').replace(/\/$/, '')
const template = await readFile(join(dist, 'index.html'), 'utf8')
const getJson = async (path) => {
  const response = await fetch(`${apiOrigin}${path}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return response.json()
}

const legalSlugs = {
  '/avisolegal': 'aviso-legal',
  '/protecciondatos': 'proteccion-datos',
  '/booking-policies': 'booking-policies',
  '/reservas-especiales-politica': 'special-booking-politics',
}
const [sidebarResponse, homeResponse, groupResponse, postresResponse, cafesResponse, bebidasResponse, tintoResponse, ...legalResponses] = await Promise.all([
  getJson('/api/menus/sidebar'), getJson('/api/menus/home'),
  getJson('/api/menuDeGruposBackend/getActiveMenusForDisplay'), getJson('/api/postres'),
  getJson('/api/comida/cafes?active=1'), getJson('/api/comida/bebidas?active=1'),
  getJson('/api/vinos?tipo=TINTO&include_image=0'),
  ...Object.values(legalSlugs).map((slug) => getJson(`/api/public/legal-page?slug=${slug}`)),
])
// Coordination id: seo_item_routes_v1 - one public route per active dish and
// per active wine. The endpoint is optional: an older backend simply means no
// item pages, never a broken build.
const itemRoutesResponse = await getJson('/api/seo/item-routes').catch(() => ({ items: [] }))
// Coordination id: cafes_page_seo_v1 - optional too: no endpoint keeps the defaults.
const cafesSeo = (await getJson('/api/public/cafes-seo').catch(() => ({}))).seo || {}
const sidebar = {
  menus: sidebarResponse.menus || [], visible_sections: sidebarResponse.visible_sections || [],
  cafe_page_active: Boolean(sidebarResponse.cafe_page_active), bebidas_page_active: Boolean(sidebarResponse.bebidas_page_active),
  postres_page_active: Boolean(sidebarResponse.postres_page_active), vinos_page_active: sidebarResponse.vinos_page_active !== false,
  postres_web_placement: sidebarResponse.postres_web_placement || 'inside_menus', cafes_web_placement: sidebarResponse.cafes_web_placement || 'inside_menus',
  vinos_web_placement: sidebarResponse.vinos_web_placement || 'inside_menus', bebidas_web_placement: sidebarResponse.bebidas_web_placement || 'inside_menus',
  // Coordination id: foodtype_show_prices_v1
  cafes_show_prices: sidebarResponse.cafes_show_prices !== false, bebidas_show_prices: sidebarResponse.bebidas_show_prices !== false,
  vinos_show_prices: sidebarResponse.vinos_show_prices !== false,
}
const menus = {}
await Promise.all(sidebar.menus.map(async (item) => {
  const response = await getJson(`/api/menus/${item.id}`)
  const menu = { ...ssr.normalizePublicMenu(response.menu), slug: response.menu.slug || item.slug || '' }
  if (menu.active && menu.menu_public_active !== false) menus[String(menu.id)] = menu
}))
const homeMenus = homeResponse.menus || []
const groupMenus = (groupResponse.menus || []).map((menu) => ({
  ...menu,
  slug: menus[String(menu.id)]?.slug || menu.slug,
  seo_slug: menus[String(menu.id)]?.seo_slug || menu.seo_slug,
}))
const postres = postresResponse.postres || []
const cafes = cafesResponse.items || []
const bebidas = bebidasResponse.items || []
const vinos = { TINTO: tintoResponse.vinos || [] }
const itemRoutes = (itemRoutesResponse.items || []).filter((item) => item && item.active !== false)
// Coordination id: seo_item_persistent_pages_v1 - every dish or wine page that
// ever existed keeps answering 200: switched off, out of its menu or deleted,
// it renders its last content as "not in the carta right now". The link to its
// menu is replaced by today's menu when that menu is no longer published.
const unavailableItemRoutesRaw = (itemRoutesResponse.unavailable || []).filter(Boolean).map((item) => ({ ...item, active: false }))
const legalPages = Object.fromEntries(legalResponses.map((page) => [page.slug, page]))

// Persistent legacy menu aliases still reported as 404 in Search Console.
// 99005 is intentionally omitted pending a decision on its destination.
const redirects = { ...(itemRoutesResponse.redirects || {}), '/menu/99000': '/menu/menu-del-dia', '/menu/99001': '/menu/menu-fin-de-semana', '/menu/99002': '/menu/menu-navidad', '/index.php': '/', '/reservas.php': '/reservas', '/avisolegal.html': '/avisolegal', '/protecciondatos.html': '/protecciondatos', '/booking_policies.php': '/booking-policies', '/reservas-especiales-politica.html': '/reservas-especiales-politica', '/menudegrupos': '/menusdegrupos', '/menudegrupos.php': '/menusdegrupos', '/menusdegrupos.php': '/menusdegrupos' }
const conventionalMenus = Object.values(menus).filter((menu) => menu.menu_type === 1 && menu.active)
const legacyMenus = {
  DIA: conventionalMenus.find((menu) => String(menu.legacy_source_table || '').toUpperCase() === 'DIA') || conventionalMenus.find((menu) => menu.slug === 'menu-del-dia-41'),
  FINDE: conventionalMenus.find((menu) => String(menu.legacy_source_table || '').toUpperCase() === 'FINDE') || conventionalMenus.find((menu) => menu.slug === 'menu-fin-de-semana-42'),
}
for (const menu of Object.values(menus)) {
  const target = ssr.menuPath(menu)
  // The ID is stable; preserve both legacy forms when an SEO slug is set.
  if (menu.slug || menu.seo_slug) redirects[`/menu/${menu.id}`] = target
  if (menu.slug && menu.seo_slug) redirects[`/menu/${menu.id}/${encodeURIComponent(menu.slug)}`] = target
}
const seasonalMenus = Object.values(menus).filter((menu) => menu.menu_type === 6 && menu.active)
const menuText = (menu) => `${menu.menu_title || ''} ${menu.slug || ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const seasonalLegacyMenus = {
  menuNavidad: seasonalMenus.find((menu) => menu.slug === 'menu-navidad-50') || seasonalMenus.find((menu) => menuText(menu).includes('navidad') && !menuText(menu).includes('grupo')),
  menuNochevieja: seasonalMenus.find((menu) => menuText(menu).includes('nochevieja')),
  menusanvalentin: seasonalMenus.find((menu) => menuText(menu).includes('valentin')),
}
// Coordination id: valentine_page_v1 - celebrations with a permanent page keep
// one 301 to it even while the backoffice has no menu for them.
const seasonalPages = { menusanvalentin: ssr.VALENTINE_PATH }
const retiredLegacyPaths = []
// Coordination id: special_menu_schedule_v1 - the old routes of a celebration
// survive between seasons: while its menu is not published they redirect to the
// menus page, and only temporarily, so the route is not lost for next year.
const temporaryRedirects = []
for (const [source, menu] of Object.entries({ ...legacyMenus, ...seasonalLegacyMenus })) {
  const path = source === 'DIA' ? '/menudeldia' : source === 'FINDE' ? '/menufindesemana' : `/${source}`
  const target = menu ? ssr.menuPath(menu) : seasonalPages[source]
  if (!target && source in seasonalLegacyMenus) {
    temporaryRedirects.push(path, `${path}.php`)
    redirects[path] = redirects[`${path}.php`] = '/menusdegrupos'
    continue
  }
  if (!target) {
    retiredLegacyPaths.push(path, `${path}.php`)
    continue
  }
  redirects[path] = target
  redirects[`${path}.php`] = target
}
if (sidebar.postres_page_active) redirects['/confpostres.php'] = '/postres'
else retiredLegacyPaths.push('/confpostres.php')
// Coordination id: seo_404_cleanup_v1 - a food page switched off in the
// backoffice (its dishes live inside the menus) redirects to today's menu
// instead of answering 404. Same for its legacy .php URL.
const todayMenuPath = legacyMenus.DIA ? ssr.menuPath(legacyMenus.DIA) : ''
for (const [path, active] of Object.entries({ '/postres': sidebar.postres_page_active, '/cafes': sidebar.cafe_page_active, '/bebidas': sidebar.bebidas_page_active })) {
  if (active || !todayMenuPath) continue
  redirects[path] = todayMenuPath
  if (path === '/postres') {
    redirects['/confpostres.php'] = todayMenuPath
    const retired = retiredLegacyPaths.indexOf('/confpostres.php')
    if (retired >= 0) retiredLegacyPaths.splice(retired, 1)
  }
}
const renderedMenuPaths = new Set(Object.values(menus).map((menu) => ssr.menuPath(menu)))
const unavailableItemRoutes = unavailableItemRoutesRaw.map((item) => (
  item.entity_type === 'wine' || renderedMenuPaths.has(item.menu_path) ? item : { ...item, menu_path: todayMenuPath }
))
const pageItemRoutes = [...itemRoutes, ...unavailableItemRoutes]
// Coordination id: seo_item_suffix_redirects_v1 - "-3" URLs the slug repair
// published for a while (same dish name plus a numeric suffix) and that left no
// alias in the registry. 301 only while the dish page exists and the registry
// says nothing about the old URL; otherwise it stays a clean 404.
const pageItemPaths = new Set(pageItemRoutes.map((item) => item.path))
for (const target of ['/platos/calamar-en-tempura-con-alioli-de-miel-y-romero', '/platos/arroz-seco-de-pulpo-y-gambones']) {
  const source = `${target}-3`
  if (pageItemPaths.has(target) && !pageItemPaths.has(source) && !redirects[source]) redirects[source] = target
}
const unavailableItemPaths = new Set(unavailableItemRoutes.flatMap((item) => [item.path, `/en${item.path}`]))
const withEnglish = Object.fromEntries(Object.entries(redirects).flatMap(([from, to]) => [[from, to], [`/en${from}`, `/en${to === '/' ? '' : to}`]]))
const baseData = { menus, sidebar, redirects: withEnglish, itemRoutes: pageItemRoutes, cafesSeo, groupMenuFrom: ssr.groupMenuFrom(groupMenus, menus) }
const foodActive = { '/postres': sidebar.postres_page_active, '/vinos': sidebar.vinos_page_active, '/cafes': sidebar.cafe_page_active, '/bebidas': sidebar.bebidas_page_active }
const routes = ssr.PUBLIC_ROUTES.filter((route) => foodActive[route.path] !== false)
const editorialPaths = routes.filter((route) => route.prerender).flatMap((route) => route.localized ? [route.path, `/en${route.path === '/' ? '' : route.path}`] : [route.path])
const menuPaths = Object.values(menus).flatMap((menu) => {
  const path = ssr.menuPath(menu)
  return [path, `/en${path}`]
})
// Coordination id: group_menu_reference_v1 - communions and christenings show them.
const activeGroupMenus = Object.fromEntries(groupMenus.filter((menu) => menus[String(menu.id)]).map((menu) => [menu.id, menus[String(menu.id)]]))
// Coordination id: seo_item_routes_v1 - one page per dish and per wine.
const itemPaths = pageItemRoutes.flatMap((item) => [item.path, `/en${item.path}`])
const paths = [...new Set([...editorialPaths, ...menuPaths, ...itemPaths])]
const barePath = (path) => path === '/en' ? '/' : path.startsWith('/en/') ? path.slice(3) : path

const renderedPaths = new Set(paths)
const renderedBodies = new Map()
const gitDate = (file) => {
  try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', `frontend/${file}`], { cwd: repository, encoding: 'utf8' }).trim() }
  catch { return '' }
}
const editorialFiles = new Map([
  ['/', 'src/routes/client/Home.tsx'],
  ['/contacto', 'src/routes/client/Contacto.tsx'],
  ['/arroces-y-paellas', 'src/lib/editorialContent.ts'],
  ['/guia-arroces-valencianos', 'src/lib/editorialContent.ts'],
  ['/checklist-celebraciones', 'src/lib/celebrationContent.ts'],
  ['/restaurante-albufera-catarroja', 'src/lib/resourceContent.ts'],
  [ssr.VALENTINE_PATH, 'src/lib/valentineContent.ts'],
  ['/eventos', 'src/routes/client/Eventos.tsx'],
  ['/bodas', 'src/routes/client/CelebrationLanding.tsx'],
  ['/comuniones', 'src/lib/familyCelebrationContent.ts'],
  ['/bautizos', 'src/lib/familyCelebrationContent.ts'],
  ['/eventos-empresa', 'src/lib/celebrationContent.ts'],
  ['/cumpleanos', 'src/lib/celebrationContent.ts'],
  ['/menusdegrupos', 'src/routes/client/GroupLanding.tsx'],
  ['/postres', 'src/routes/client/Postres.tsx'],
  ['/cafes', 'src/routes/client/Cafes.tsx'],
  ['/bebidas', 'src/routes/client/Bebidas.tsx'],
  ['/vinos', 'src/routes/client/Vinos.tsx'],
  ['/politica-cookies', 'src/routes/client/PoliticaCookies.tsx'],
])
const dateOnly = (value) => String(value || '').slice(0, 10)
const validDate = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(dateOnly(value)) ? dateOnly(value) : '')
// La fecha editorial sale del mapa versionado (la fuente de la verdad: en
// produccion no hay .git) y, si el build tiene historico, de git. El mapa
// manda; git solo pisa cuando aporta una fecha mas reciente.
const editorialDates = new Map([
  ...Object.entries(EDITORIAL_LASTMOD).map(([route, date]) => [route, validDate(date)]),
  ...[...editorialFiles].map(([route, file]) => [route, [validDate(EDITORIAL_LASTMOD[route]), validDate(gitDate(file))].filter(Boolean).sort().at(-1)]).filter(([, date]) => date),
])
// Ultimo recurso para que ninguna URL del sitemap se quede sin fecha: la
// revision mas reciente del sitio.
const fallbackDate = validDate(gitDate('src/lib/routes.ts'))
  || Object.values(EDITORIAL_LASTMOD).map(validDate).filter(Boolean).sort().at(-1)
  || ''
const newest = (...dates) => dates.map(dateOnly).filter((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)).sort().at(-1) || fallbackDate
const itemRoutesByPath = new Map(pageItemRoutes.map((item) => [item.path, item]))
const lastModified = ({ bare, menu, legalPage }) => newest(
  editorialDates.get(bare),
  // Coordination id: seo_item_routes_v1 - the date of the dish or the wine.
  itemRoutesByPath.get(bare)?.updated_at,
  menu?.modified_at,
  menu?.created_at,
  legalPage?.updatedAt,
  bare === '/arroces-y-paellas' || bare === '/guia-arroces-valencianos'
    ? [41, 42, 1].map((id) => menus[String(id)]?.modified_at)
    : '',
)
const htmlFor = (path, body, head, pageData) => {
  const lang = path === '/en' || path.startsWith('/en/') ? 'en' : 'es'
  const bootstrap = JSON.stringify(pageData).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
  return template.replace('<html lang="es">', `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, '').replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="app"></div>', `<div id="app">${body}</div>`)
    .replace('<script type="module"', `<script>window.__VILLACARMEN_DATA__=${bootstrap}</script>\n    <script type="module"`)
}

for (const path of paths) {
  const bare = barePath(path)
  const menu = Object.values(menus).find((item) => ssr.menuPath(item) === bare)
  const isGroup = bare === '/menusdegrupos'
  const isFamily = bare === '/comuniones' || bare === '/bautizos'
  const legalSlug = legalSlugs[bare]
  const pageData = {
    ...baseData,
    // Special menus also embed the other seasonal menus so special_menu_practical_v1 can link them.
    menus: menu ? (seasonalMenus.includes(menu) ? Object.fromEntries(seasonalMenus.map((item) => [item.id, item])) : { [menu.id]: menu }) : isGroup || bare === '/arroces-y-paellas' || bare === '/guia-arroces-valencianos' ? menus : isFamily ? activeGroupMenus : {},
    homeMenus: bare === '/' ? homeMenus : undefined,
    groupMenus: isGroup || isFamily ? groupMenus : undefined,
    postres: bare === '/postres' ? postres : undefined,
    cafes: bare === '/cafes' ? cafes : undefined,
    bebidas: bare === '/bebidas' ? bebidas : undefined,
    vinos: bare === '/vinos' ? vinos : undefined,
    legalPages: legalSlug ? { [legalSlug]: legalPages[legalSlug] } : undefined,
  }
  const body = ssr.renderPage(path, pageData)
  renderedBodies.set(path, body)
  const head = ssr.renderHead(path)
  const html = htmlFor(path, body, head, pageData)
  const output = join(dist, path === '/' ? 'index.html' : `${path.replace(/^\//, '')}/index.html`)
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, html)
}

const notFoundData = { ...baseData, menus: {} }
const notFound = ssr.renderPage('/404', notFoundData)
const notFoundHead = ssr.renderHead('/404')
const notFoundHtml = htmlFor('/404', notFound, notFoundHead, notFoundData)
await writeFile(join(dist, '404.html'), notFoundHtml)
await writeFile(join(dist, 'gone.html'), notFoundHtml)

// Coordination id: gift_cards_seo_routes_v1 - shell for the gift card routes.
// The backend fills the marker with the SEO head (title, canonical, og:*,
// JSON-LD) of the catalogue, each active product or the private noindex flows.
const giftShellData = { ...baseData, menus: {} }
const giftShellHtml = htmlFor('/tarjetas-regalo', ssr.renderPublicShell('/tarjetas-regalo', giftShellData), '<!--gift-cards-head-->', giftShellData)
await writeFile(join(dist, 'gift-shell.html'), giftShellHtml)

// Coordination id: special_menu_schedule_v1 - shell of the special menus that
// have dates. The backend decides the state of the day and fills the tokens
// (title, description, route) and the content, so the page changes on its date
// without a new build.
for (const [lang, prefix] of [['es', ''], ['en', '/en']]) {
  const path = `${prefix}/menu/__SM_SLUG__`
  const text = { title: '__SM_NAME__ | __SM_BRAND__', description: '__SM_DESCRIPTION__' }
  const placeholder = ssr.normalizePublicMenu({
    id: 0, menu_title: '__SM_NAME__', menu_type: 6, active: true, seo_slug: '__SM_SLUG__',
    seo_title: text.title, seo_title_english: text.title, seo_description: text.description, seo_description_english: text.description,
  })
  const shellBody = ssr.renderPublicShell(path, { ...baseData, menus: { 0: placeholder } })
  await writeFile(join(dist, `special-menu-shell.${lang}.html`), htmlFor(path, shellBody, ssr.renderHead(path), { ...baseData, menus: {} }))
}

// Dynamic/private pages still need correct metadata before hydration. Keep
// their shell at the root; the backend serves it only for manifest app paths.
const appPaths = routes.flatMap((route) => route.localized ? [route.path, `/en${route.path === '/' ? '' : route.path}`] : [route.path])
const dynamicPaths = [...new Set([...appPaths, ...menuPaths])].filter((path) => !renderedPaths.has(path))
for (const path of dynamicPaths) {
  const bare = barePath(path)
  const pageData = { ...baseData, menus: bare.startsWith('/menu/') ? menus : {} }
  // Booking-management views intentionally remain client-rendered: some read
  // their private token from window.location during render. Render their public
  // layout separately so the footer and internal links still exist in the
  // served HTML; only the private route content waits for hydration.
  const route = ssr.PUBLIC_ROUTES.find((item) => item.path === bare)
  const body = route && !route.prerender
    ? route.path === '/backoffice' ? '' : ssr.renderPublicShell(route.localized ? path : route.path, pageData)
    : ssr.renderPage(path, pageData)
  const head = ssr.renderHead(path)
  if (ssr.publicMarkdownPaths().includes(path)) renderedBodies.set(path, body)
  const output = join(dist, `${path.replace(/^\//, '')}/index.html`)
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, htmlFor(path, body, head, pageData))
}
const indexablePaths = paths.filter((path) => !ssr.PUBLIC_ROUTES.some((route) => !route.indexable && (path === route.path || path === `/en${route.path}`)))
// Only pages actually rendered in this build plus the public booking start page.
// Coordination id: seo_item_persistent_pages_v1 - a dish or wine out of the
// carta keeps a permanent, indexable page: it stays in the sitemap with its
// Markdown alternate, but never in llms.txt (it is not served today).
const markdownPaths = [...new Set([...paths, ...ssr.publicMarkdownPaths().filter((path) => barePath(path) === '/reservas')])]
const absolute = (value) => `${ssr.SITE_ORIGIN}${value}`
// Coordination id: seo_item_routes_v1 - the Markdown and the sitemap of a
// dish or a wine use its own title, description and canonical.
const itemEntries = ssr.catalogItemRoutes(pageItemRoutes)
const geoEntries = geoManifest({
  paths: markdownPaths, pages: Object.fromEntries(renderedBodies), menus, legalPages, items: itemEntries,
  ssr: { ...ssr, barePath, legalSlugs }, lastModified,
})
const indexableGeoEntries = geoEntries.filter((entry) => indexablePaths.includes(entry.path))
for (const entry of geoEntries) {
  if (!entry.body) throw new Error(`[geo] ${entry.path} has no rendered Markdown body`)
  const output = join(dist, markdownPath(entry.path).replace(/^\//, ''))
  await mkdir(dirname(output), { recursive: true })
  await writeFile(output, markdownDocument(entry))
}
const llms = llmsFiles(geoEntries, { archived: unavailableItemPaths })
await writeFile(join(dist, 'llms.txt'), llms.summary)
const urlEntries = indexableGeoEntries.map((entry) => {
  const es = barePath(entry.path)
  const en = `/en${es === '/' ? '' : es}`
  // lastmod is optional; an empty element is an invalid W3C date for Google.
  const lastmod = entry.lastModified ? `<lastmod>${entry.lastModified}</lastmod>` : ''
  return `  <url><loc>${absolute(entry.path)}</loc>${lastmod}<xhtml:link rel="alternate" hreflang="es" href="${absolute(es)}"/><xhtml:link rel="alternate" hreflang="en" href="${absolute(en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${absolute(es)}"/></url>`
}).join('\n')
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries}\n</urlset>\n`)
// Public documentation is deliberately available to search and AI crawlers.
// Private/backoffice and noindex booking flows are not added to any index.
const aiCrawlers = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent']
// Nada de esto es contenido: ni la API, ni las descargas, ni las URLs con
// parametros (los enlaces de reserva van con token y no deben indexarse).
const privatePaths = [
  // Public catalog API (GET /api/gift-cards, /api/gift-cards/{slug}) stays crawlable so
  // Googlebot can render the gift card pages; private gift card APIs remain blocked.
  'Allow: /api/gift-cards',
  'Disallow: /api/gift-cards/t/', 'Disallow: /api/gift-cards/orders/', 'Disallow: /api/gift-cards/qr/',
  'Disallow: /api/gift-cards/checkout', 'Disallow: /api/gift-cards/recover', 'Disallow: /api/gift-cards/availability',
  'Disallow: /backoffice', 'Disallow: /downloads/', 'Disallow: /api/', 'Disallow: /*?',
  // Coordination id: gift_cards_seo_routes_v1 - private gift card flows.
  'Disallow: /tarjetas-regalo/checkout', 'Disallow: /tarjetas-regalo/pedido/', 'Disallow: /tarjetas-regalo/t/', 'Disallow: /gc/v/',
]
const robots = [
  'User-agent: *', 'Allow: /', ...privatePaths, '',
  ...aiCrawlers.flatMap((agent) => [`User-agent: ${agent}`, 'Allow: /', ...privatePaths, '']),
  `Sitemap: ${ssr.SITE_ORIGIN}/sitemap.xml`,
  `# Generative-engine index with canonical HTML and per-page Markdown links: ${ssr.SITE_ORIGIN}/llms.txt`,
  '',
].join('\n')
await writeFile(join(dist, 'robots.txt'), robots)
await writeFile(join(dist, 'seo-routes.json'), JSON.stringify({ lastModified: Object.fromEntries(geoEntries.map((entry) => [entry.path, entry.lastModified])), markdownPaths: Object.fromEntries(geoEntries.map((entry) => [entry.path, markdownPath(entry.path)])), redirects: withEnglish, temporaryRedirects: temporaryRedirects.flatMap((path) => [path, `/en${path}`]), gonePaths: [...new Set([...ssr.GONE_PATHS, ...retiredLegacyPaths, ...(itemRoutesResponse.gone || [])])].flatMap((path) => [path, `/en${path}`]), menuPaths: Object.fromEntries(Object.values(menus).map((menu) => [menu.id, ssr.menuPath(menu)])), groupMenuPaths: Object.fromEntries(groupMenus.filter((menu) => menus[String(menu.id)]).map((menu) => [menu.id, ssr.menuPath(menu)])), appPaths }, null, 2))
console.log(`[prerender] seo_item_persistent_pages_v1 unavailable=${unavailableItemRoutes.length} redirected=${Object.keys(itemRoutesResponse.redirects || {}).length} gone=${(itemRoutesResponse.gone || []).length}`)
console.log(`[prerender] rendered ${paths.length} pages, ${Object.keys(menus).length} menus, ${indexableGeoEntries.length} sitemap URLs and ${geoEntries.length} Markdown alternatives`)
