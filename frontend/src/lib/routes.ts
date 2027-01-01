import { prerenderData } from './prerenderData'
import { euros, type GroupMenuFrom } from './groupMenus'
import { VALENTINE_HOURS, VALENTINE_PATH } from './valentineContent'
export const SITE_ORIGIN = 'https://www.alqueriavillacarmen.com'
export const SOCIAL_IMAGE = 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_4.webp'
export type Language = 'es' | 'en'

export type RouteMetadata = {
  path: string
  indexable: boolean
  prerender: boolean
  localized: boolean
  title: Record<Language, string>
  description: Record<Language, string>
}

const page = (
  path: string,
  title: [string, string],
  description: [string, string],
  options: Partial<Pick<RouteMetadata, 'indexable' | 'prerender' | 'localized'>> = {},
): RouteMetadata => ({
  path,
  indexable: options.indexable ?? true,
  prerender: options.prerender ?? true,
  localized: options.localized ?? true,
  title: { es: title[0], en: title[1] },
  description: { es: description[0], en: description[1] },
})

// The single editorial route registry used by the renderer, head and sitemap.
// Menu URLs are appended from the same public catalog that creates their HTML.
export const PUBLIC_ROUTES: RouteMetadata[] = [
  page('/', ['Restaurante en Catarroja | Alquería Villa Carmen', 'Restaurant in Catarroja | Alqueria Villa Carmen'], ['Come en Alquería Villa Carmen, restaurante de arroces en Catarroja. Consulta los menús, conoce nuestros salones y jardines y reserva tu mesa.', 'Mediterranean food, rice dishes, menus and celebrations in an alqueria with gardens in Catarroja, Valencia.']),
  page('/contacto', ['Contacto y cómo llegar | Alquería Villa Carmen', 'Contact and directions | Alqueria Villa Carmen'], ['Dirección, horario, teléfono y cómo llegar a Alquería Villa Carmen en Catarroja.', 'Address, opening hours, phone and directions to Alqueria Villa Carmen in Catarroja.']),
  // Coordination id: seo_ctr_titles_v2 - name real dishes, minimum, opening days and action. Valencian paella is always "por encargo".
  page('/arroces-y-paellas', ['Arrocería en Catarroja: paellas, arroces y fideuá | Villa Carmen', 'Rice restaurant in Catarroja: paella, rice and fideuá | Villa Carmen'], [
    'Paella valenciana por encargo, arroz a banda, del senyoret, melosos y fideuá, desde 2 personas. Abrimos de jueves a domingo a mediodía. Reserva mesa.',
    'Valencian paella made to order, arroz a banda, senyoret and creamy rice, and fideuá, for two or more. Open Thursday to Sunday for lunch. Book a table.']),
  page('/eventos', ['Salones para celebraciones en Catarroja | Villa Carmen', 'Celebration venue in Catarroja | Villa Carmen'], ['Salones y jardines en una alquería de Catarroja para celebraciones: bodas, comuniones, bautizos, cumpleaños y eventos de empresa. Pide tu propuesta.', 'Rooms and gardens in a Catarroja alqueria for celebrations: weddings, communions, christenings, birthdays and company events. Request a proposal.']),
  page('/bodas', ['Bodas en Catarroja, cerca de Valencia | Villa Carmen', 'Weddings in Catarroja: rooms and gardens | Villa Carmen'], ['Descubre Villa Carmen para tu boda en Catarroja, cerca de Valencia. Conoce los espacios y solicita una visita y una propuesta para vuestra fecha.', 'Rooms, gardens, cuisine and personal planning for weddings in Catarroja, Valencia.']),
  page('/comuniones', ['Comuniones cerca de Valencia: menús y salones | Villa Carmen', 'Communion lunches near Valencia: menus and rooms | Villa Carmen'], ['Menús de grupo para la comida de comunión, salones y jardines en Catarroja, cerca de Valencia. Consulta los platos y pide tu propuesta.', 'Group menus for your communion lunch, rooms and gardens in Catarroja, near Valencia. See the dishes and request your proposal.']),
  page('/bautizos', ['Bautizos cerca de Valencia: menús y comida familiar | Villa Carmen', 'Christening lunches near Valencia: family menus | Villa Carmen'], ['Menús de grupo para la comida de bautizo, a mediodía y después de la ceremonia, en Catarroja, cerca de Valencia. Pide tu propuesta.', 'Group menus for your christening lunch after the ceremony in Catarroja, near Valencia. Request your proposal.']),
  // Coordination id: birthday_landing_v1 - last target search without its own page.
  page('/cumpleanos', ['Celebrar un cumpleaños en Catarroja | Villa Carmen', 'Birthday celebrations in Catarroja | Villa Carmen'], ['Celebra tu cumpleaños en Villa Carmen, Catarroja, cerca de Valencia: menús de grupo desde 6 personas, salones y jardines. Pide tu propuesta o reserva mesa.', 'Celebrate a birthday at Villa Carmen in Catarroja, near Valencia: group menus from 6 people, rooms and gardens. Request a proposal or book a table.']),
  page('/eventos-empresa', ['Comidas de empresa en Catarroja, Valencia | Villa Carmen', 'Company lunches in Catarroja, Valencia | Villa Carmen'], ['Organiza una comida de empresa en Villa Carmen, Catarroja. Consulta menús y espacios y solicita una propuesta con fecha, asistentes y necesidades.', 'Plan a company lunch in Catarroja, near Valencia. Explore menus and rooms, then request a proposal for your date, guests and needs.']),
  page('/guia-arroces-valencianos', ['Guía de arroces valencianos | Villa Carmen', 'Guide to Valencian rice dishes | Villa Carmen'], ['Guía práctica para entender los arroces secos y melosos, la paella valenciana y cómo elegir y reservar en Catarroja.', 'A practical guide to dry and creamy rice, Valencian paella and choosing and booking a meal in Catarroja.']),
  page('/checklist-celebraciones', ['Checklist para bodas y celebraciones | Villa Carmen', 'Wedding and celebration checklist | Villa Carmen'], ['Checklist práctica para organizar una boda, comunión o evento: invitados, menú, alérgenos, espacios, horarios y confirmaciones.', 'A practical wedding, communion and event checklist: guests, menu, allergens, spaces, timings and confirmations.']),
  page('/menusdegrupos', ['Menús de grupo en Catarroja, Valencia | Villa Carmen', 'Group menus in Catarroja, Valencia | Villa Carmen'], ['Compara los menús para grupos de Villa Carmen en Catarroja, cerca de Valencia: platos principales, bebidas y suplementos. Pide tu propuesta.', 'Compare Villa Carmen’s group menus in Catarroja, near Valencia: main courses, drinks and supplements. Request your proposal.']),
  // Coordination id: seo_ctr_titles_v2 - "puerto" and "cerca": the restaurant is near the port, not at it. Lunch only: do not promise dinners.
  page('/restaurante-albufera-catarroja', ['Restaurante cerca de la Albufera y el puerto de Catarroja | Villa Carmen', 'Restaurant near l’Albufera and Catarroja port | Villa Carmen'], ['Come arroces secos y melosos entre jardines, cerca del puerto de Catarroja y la Albufera. Abrimos de jueves a domingo a mediodía. Mira los menús y reserva.', 'Dry and creamy rice dishes among the gardens, near Catarroja port and l’Albufera. Open Thursday to Sunday for lunch. Check the menus and book a table.']),
  // Coordination id: valentine_page_v1 - no price here while the 2027 menu is not confirmed.
  page(VALENTINE_PATH, ['Menú San Valentín | Restaurante en Catarroja, Valencia', 'Valentine’s Day menu | Restaurant in Catarroja, Valencia'], [
    `San Valentín 2027 es domingo, 14 de febrero: abrimos ${VALENTINE_HOURS.es}. Menú por confirmar; mira el de 2026 como referencia y cómo reservar mesa.`,
    `Valentine’s Day 2027 is Sunday 14 February: lunch ${VALENTINE_HOURS.en}. Menu to be confirmed; see the 2026 menu for reference and how to book.`]),
  page('/postres', ['Postres caseros | Alquería Villa Carmen', 'Homemade desserts | Alqueria Villa Carmen'], ['Consulta la carta de postres de nuestro restaurante en Catarroja.', 'Explore the dessert menu at our restaurant in Catarroja.']),
  page('/vinos', ['Carta de vinos | Alquería Villa Carmen', 'Wine list | Alqueria Villa Carmen'], ['Vinos valencianos y otras denominaciones para acompañar nuestra cocina mediterránea.', 'Valencian wines and other appellations to accompany our Mediterranean cuisine.']),
  page('/cafes', ['Cafés | Alquería Villa Carmen', 'Coffee | Alqueria Villa Carmen'], ['Consulta nuestra selección de cafés para terminar la sobremesa.', 'Explore our coffee selection to finish your meal.']),
  page('/bebidas', ['Bebidas | Alquería Villa Carmen', 'Drinks | Alqueria Villa Carmen'], ['Consulta la carta de bebidas de Alquería Villa Carmen.', 'Explore the drinks list at Alqueria Villa Carmen.']),
  page('/avisolegal', ['Aviso legal | Alquería Villa Carmen', 'Legal notice | Alqueria Villa Carmen'], ['Información legal del sitio web de Alquería Villa Carmen.', 'Legal information for the Alqueria Villa Carmen website.']),
  page('/protecciondatos', ['Protección de datos | Alquería Villa Carmen', 'Data protection | Alqueria Villa Carmen'], ['Política de privacidad y protección de datos de Alquería Villa Carmen.', 'Privacy and data protection policy for Alqueria Villa Carmen.']),
  page('/politica-cookies', ['Política de cookies | Alquería Villa Carmen', 'Cookie policy | Alqueria Villa Carmen'], ['Qué cookies usa la web de Alquería Villa Carmen, para qué sirven y cómo gestionar tu consentimiento.', 'Which cookies the Alqueria Villa Carmen website uses, what they are for and how to manage your consent.']),
  page('/booking-policies', ['Política de reservas | Alquería Villa Carmen', 'Booking policy | Alqueria Villa Carmen'], ['Condiciones aplicables a las reservas de Alquería Villa Carmen.', 'Terms and conditions for bookings at Alqueria Villa Carmen.']),
  page('/reservas-especiales-politica', ['Política de fechas festivas | Villa Carmen', 'Festive-date booking policy | Villa Carmen'], ['Condiciones de reserva para menús y fechas festivas.', 'Booking conditions for festive menus and dates.']),
  page('/reservas', ['Reservar mesa | Alquería Villa Carmen', 'Book a table | Alqueria Villa Carmen'], ['Consulta disponibilidad y reserva mesa en Alquería Villa Carmen.', 'Check availability and book a table at Alqueria Villa Carmen.'], { indexable: false, prerender: false }),
  page('/reservas/modificar', ['Modificar reserva | Villa Carmen', 'Change booking | Villa Carmen'], ['Gestiona una reserva existente.', 'Manage an existing booking.'], { indexable: false, prerender: false }),
  page('/reservas/pago-completado', ['Pago completado | Villa Carmen', 'Payment completed | Villa Carmen'], ['Estado del pago de tu reserva.', 'Your booking payment status.'], { indexable: false, prerender: false, localized: false }),
  page('/confirm', ['Confirmar reserva | Villa Carmen', 'Confirm booking | Villa Carmen'], ['Confirmación de una reserva.', 'Booking confirmation.'], { indexable: false, prerender: false, localized: false }),
  page('/cancel', ['Cancelar reserva | Villa Carmen', 'Cancel booking | Villa Carmen'], ['Cancelación de una reserva.', 'Booking cancellation.'], { indexable: false, prerender: false, localized: false }),
  page('/update-rice', ['Elegir arroz | Villa Carmen', 'Choose rice | Villa Carmen'], ['Actualiza la elección de arroz de tu reserva.', 'Update the rice choice for your booking.'], { indexable: false, prerender: false, localized: false }),
  page('/baja-publicidad', ['Baja de comunicaciones | Villa Carmen', 'Unsubscribe | Villa Carmen'], ['Gestiona tu baja de comunicaciones comerciales.', 'Manage your marketing communications subscription.'], { indexable: false, prerender: false, localized: false }),
  page('/backoffice', ['Backoffice | Villa Carmen', 'Backoffice | Villa Carmen'], ['Acceso privado de gestión.', 'Private management access.'], { indexable: false, prerender: false, localized: false }),
]

export function stripLanguagePrefix(pathname: string): { lang: Language; path: string } {
  const path = pathname.split('?')[0].split('#')[0] || '/'
  if (path === '/en' || path.startsWith('/en/')) {
    const stripped = path.slice(3) || '/'
    return { lang: 'en', path: stripped.startsWith('/') ? stripped : `/${stripped}` }
  }
  return { lang: 'es', path }
}

export function localizedPath(path: string, lang: Language): string {
  const clean = path.split('?')[0].split('#')[0] || '/'
  return lang === 'en' ? `/en${clean === '/' ? '' : clean}` : clean
}

export function equivalentLanguagePath(pathname: string, lang: Language): string {
  const current = stripLanguagePrefix(pathname)
  // Operational booking/unsubscribe routes have no English variant. Keep
  // their language controls on the real URL instead of emitting dead /en links.
  const route = PUBLIC_ROUTES.find((item) => item.path === current.path)
  if (route && !route.localized) return current.path
  return localizedPath(current.path, lang)
}

// Coordination id: menu_seo_content_v1 - these menus show their SEO intro/FAQ
// below the title instead of after the dishes.
export function menuSEOInline(menu: { id: number; slug?: string | null; seo_slug?: string | null }): boolean {
  const path = menuPath(menu)
  return path === '/menu/menu-del-dia' || path === '/menu/menu-fin-de-semana'
}

export function menuPath(menu: { id: number; slug?: string | null; seo_slug?: string | null }): string {
  const seoSlug = String(menu.seo_slug || '').trim()
  if (seoSlug) return `/menu/${encodeURIComponent(seoSlug)}`
  const slug = String(menu.slug || '').trim()
  return `/menu/${encodeURIComponent(String(menu.id))}${slug ? `/${encodeURIComponent(slug)}` : ''}`
}

// Coordination id: menu_seo_content_v1 - faq/price feed the menu FAQPage and Offer schema.
export type MenuRouteEntry = { id: number; slug: string; seo_slug?: string; title: Record<Language, string>; description: Record<Language, string>; path: string; price?: string; completo?: boolean; faq?: Record<Language, { question: string; answer: string }[]> }
// Coordination id: seo_item_routes_v1 - one public route per dish and per wine.
export type ItemRouteEntry = {
  id: number
  entityType: 'dish' | 'wine'
  slug: string
  path: string
  name: Record<Language, string>
  description: Record<Language, string>
  title: Record<Language, string>
  price?: number | null
  allergens: string[]
  photo: string
  section: string
  menuTitle: string
  menuPath: string
  tipo: string
  bodega: string
  denominacion: string
  graduacion?: number | null
  anyo: string
  // Coordination id: seo_item_unavailable_v1 - false while switched off.
  available: boolean
}
export type RouteMetadataInput = RouteMetadata | MenuRouteEntry

export function itemPath(entityType: 'dish' | 'wine', slug: string): string {
  return entityType === 'wine' ? `/vinos/${encodeURIComponent(slug)}` : `/platos/${encodeURIComponent(slug)}`
}

export function routeMetadata(pathname: string, menus: MenuRouteEntry[] = [], items: ItemRouteEntry[] = []): RouteMetadata & { canonicalPath: string } {
  const { lang, path } = stripLanguagePrefix(pathname)
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path
  const menuMatch = normalized.match(/^\/menu\/([^/]+)(?:\/([^/]+))?$/)
  if (menuMatch) {
    let routeKey = menuMatch[1]
    try { routeKey = decodeURIComponent(routeKey) } catch { /* Invalid keys fall through to 404. */ }
    const menu = menus.find((item) => /^\d+$/.test(routeKey) ? item.id === Number(routeKey) : item.seo_slug === routeKey)
    if (menu) {
      return {
        path: menu.path,
        indexable: true,
        prerender: true,
        localized: true,
        title: menu.title,
        description: menu.description,
        canonicalPath: localizedPath(menu.path, lang),
      }
    }
  }
  // Coordination id: seo_item_routes_v1 - /platos/<slug> and /vinos/<slug>.
  const itemMatch = normalized.match(/^\/(platos|vinos)\/([^/]+)$/)
  if (itemMatch) {
    const entityType = itemMatch[1] === 'vinos' ? 'wine' : 'dish'
    let slug = itemMatch[2]
    try { slug = decodeURIComponent(slug) } catch { /* Invalid slugs fall through to 404. */ }
    const item = items.find((entry) => entry.entityType === entityType && entry.slug === slug)
    if (item) {
      return {
        path: item.path,
        indexable: true,
        prerender: true,
        localized: true,
        title: item.title,
        description: item.description,
        canonicalPath: localizedPath(item.path, lang),
      }
    }
  }
  const aliases: Record<string, string> = {
    '/reservas.php': '/reservas',
    '/avisolegal.html': '/avisolegal',
    '/protecciondatos.html': '/protecciondatos',
    '/booking_policies.php': '/booking-policies',
    '/reservas-especiales-politica.html': '/reservas-especiales-politica',
    '/menudegrupos': '/menusdegrupos',
    '/menudegrupos.php': '/menusdegrupos',
  }
  const routePath = aliases[normalized] || (normalized.startsWith('/backoffice') ? '/backoffice' : normalized)
  const found = PUBLIC_ROUTES.find((route) => route.path === routePath)
  if (found) return { ...withPageSEO(found), canonicalPath: localizedPath(found.path, lang) }
  return { ...page(normalized, ['Página no encontrada | Villa Carmen', 'Page not found | Villa Carmen'], ['La página solicitada no está disponible.', 'The requested page is not available.'], { indexable: false, prerender: false, localized: false }), canonicalPath: localizedPath(normalized, lang) }
}

// Coordination id: group_menu_reference_v1 - head of the pages that quote the
// cheapest active group menu. The figure is read from the catalog in every build
// and again in the browser; without it the plain titles of PUBLIC_ROUTES stay.
const people = (minimum: number, es: string, en: string) => minimum > 1 ? { es: es.replace('#', String(minimum)), en: en.replace('#', String(minimum)) } : { es: '', en: '' }
const groupMenuHeads: Record<string, (from: GroupMenuFrom) => Pick<RouteMetadata, 'title' | 'description'>> = {
  '/comuniones': ({ price, minimum }) => {
    const group = people(minimum, ', a partir de # personas', ', for # people or more')
    return {
      title: { es: `Comuniones cerca de Valencia: menú de grupo desde ${euros(price, 'es')} | Villa Carmen`, en: `Communion lunch near Valencia: group menus from ${euros(price, 'en')} | Villa Carmen` },
      description: {
        es: `Para la comunión, menú de grupo desde ${euros(price, 'es')} por persona${group.es}. Consulta platos, bebidas y salones en Catarroja y pide tu propuesta.`,
        en: `Group menus for your communion lunch from ${euros(price, 'en')} per person${group.en}. See the dishes, drinks and rooms in Catarroja and request a proposal.`,
      },
    }
  },
  '/bautizos': ({ price, minimum }) => {
    const group = people(minimum, ' y # comensales', ' for # or more')
    return {
      title: { es: `Bautizos cerca de Valencia: menú de grupo desde ${euros(price, 'es')} | Villa Carmen`, en: `Christening lunch near Valencia: group menus from ${euros(price, 'en')} | Villa Carmen` },
      description: {
        es: `¿Qué menú elegir para un bautizo? Menús de grupo desde ${euros(price, 'es')} por persona${group.es}, a mediodía, tras la ceremonia, en Catarroja. Pide tu propuesta.`,
        en: `Lunch after the christening with group menus from ${euros(price, 'en')} per person${group.en}, in Catarroja, near Valencia. Compare dishes and request a proposal.`,
      },
    }
  },
  '/menusdegrupos': ({ price, minimum }) => {
    const group = people(minimum, ', a partir de # personas', ', for # people or more')
    return {
      title: { es: `Menús de grupo desde ${euros(price, 'es')} en Catarroja, Valencia | Villa Carmen`, en: `Group menus from ${euros(price, 'en')} in Catarroja, Valencia | Villa Carmen` },
      description: {
        es: `Menús para grupos desde ${euros(price, 'es')} por persona${group.es}, cerca de Valencia. Compara platos principales, bebidas y suplementos y pide tu propuesta.`,
        en: `Menus for groups from ${euros(price, 'en')} per person${group.en}, near Valencia. Compare main courses, drinks and supplements, then request a proposal.`,
      },
    }
  },
}

// Coordination id: cafes_page_seo_v1 - title/description set in the backoffice
// (/app/comida/cafes > Configuración) replace the defaults; empty keeps them.
function withPageSEO(route: RouteMetadata): RouteMetadata {
  const from = prerenderData().groupMenuFrom
  const priced = from && groupMenuHeads[route.path]?.(from)
  if (priced) return { ...route, ...priced }
  const seo = route.path === '/cafes' ? prerenderData().cafesSeo : undefined
  if (!seo) return route
  const pick = (value: string | undefined, fallback: string) => value?.trim() || fallback
  return {
    ...route,
    title: { es: pick(seo.seo_title, route.title.es), en: pick(seo.seo_title_english, route.title.en) },
    description: { es: pick(seo.seo_description, route.description.es), en: pick(seo.seo_description_english, route.description.en) },
  }
}

export function canonicalUrl(pathname: string, menus: MenuRouteEntry[] = [], items: ItemRouteEntry[] = []): string {
  return new URL(routeMetadata(pathname, menus, items).canonicalPath, SITE_ORIGIN).href
}

export const GONE_PATHS = [
  // Retired public report: its private equivalent lives in the backoffice.
  '/datos-busquedas-restaurante',
  '/regala', '/regala.php',
  // Retired private administration URLs: never expose them as public pages.
  '/configuracion.php', '/confreservas.php',
] as const
