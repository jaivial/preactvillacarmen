import type { CafesPageSEO, ComidaItem, Dish, HomeMenu, LegalPage, LegalPageSlug, PublicMenu, SeoItemRoute, Vino } from './types'
import type { MenuSidebarData } from './menuApi'
import type { GroupMenuFrom, GroupMenuSummary } from './groupMenus'

export type PrerenderData = {
  menus: Record<string, PublicMenu>
  homeMenus?: HomeMenu[]
  groupMenus?: GroupMenuSummary[]
  // The live group snapshot stays consistent even if a menu detail page refreshes its own cache entry.
  groupMenuDetails?: Record<string, PublicMenu>
  // Coordination id: group_menu_reference_v1 - on every page: titles need it.
  groupMenuFrom?: GroupMenuFrom
  sidebar?: MenuSidebarData
  postres?: Dish[]
  vinos?: Record<string, Vino[]>
  cafes?: ComidaItem[]
  bebidas?: ComidaItem[]
  legalPages?: Partial<Record<LegalPageSlug, LegalPage>>
  // Coordination id: seo_item_routes_v1
  itemRoutes?: SeoItemRoute[]
  // Coordination id: cafes_page_seo_v1
  cafesSeo?: CafesPageSEO
  redirects: Record<string, string>
  // Coordination id: special_menu_schedule_v1 - raw payload of a scheduled
  // special menu, written by the backend in the page it serves.
  liveMenu?: unknown
}

const EMPTY_DATA: PrerenderData = { menus: {}, redirects: {} }
const runtime = globalThis as typeof globalThis & { __VILLACARMEN_DATA__?: PrerenderData }

export function setPrerenderData(data: PrerenderData) { runtime.__VILLACARMEN_DATA__ = data }
export function prerenderData(): PrerenderData { return runtime.__VILLACARMEN_DATA__ || EMPTY_DATA }
export function initialMenu(id: number): PublicMenu | undefined { return prerenderData().menus[String(id)] }
export function initialGroupMenu(id: number): PublicMenu | undefined {
  const { groupMenuDetails, menus } = prerenderData()
  return (groupMenuDetails ?? menus)[String(id)]
}
export function initialMenuBySlug(slug: string): PublicMenu | undefined {
  let decoded = slug
  try { decoded = decodeURIComponent(slug) } catch { return undefined }
  return Object.values(prerenderData().menus).find((menu) => menu.seo_slug === decoded)
}
