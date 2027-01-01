import { euros, formatMenuPrice, getMenuViewSections } from '../routes/client/menuPublicHelpers'
import { localized, type Lang } from './i18n'
import { drinksChargedApart } from './menuBeverageNote'
import { MENU_TYPE_A_LA_CARTE_GROUP, MENU_TYPE_CLOSED_GROUP } from './menuTypeCodes'
import { initialGroupMenu, prerenderData } from './prerenderData'
import type { GroupMenuDisplay, PublicMenu } from './types'

// Coordination id: group_menu_reference_v1 - everything the public pages say
// about the group menus (price, minimum, dishes) is read from the catalog.

// minimum is 1 when the menu sets none (backendAdapters). drinksApart: no active
// menu includes the drinks in its price.
export type GroupMenuFrom = { price: string; minimum: number; drinksApart: boolean }
export type GroupMenuSummary = Pick<GroupMenuDisplay, 'id' | 'slug' | 'seo_slug' | 'menu_title' | 'menu_title_english'>

// A group à la carte has no fixed per-person price.
export function priceValue(menu: PublicMenu): number {
  const price = Number(menu.price.replace(',', '.'))
  return menu.menu_type === MENU_TYPE_CLOSED_GROUP && Number.isFinite(price) && price > 0 ? price : 0
}

// Cheapest active menu with a price. Undefined means no page may quote one: no
// active menus, no prices, or a menu whose price could not be read.
export function groupMenuFrom(active: GroupMenuSummary[] | null | undefined, menus: Record<string, PublicMenu>): GroupMenuFrom | undefined {
  let cheapest: PublicMenu | undefined
  let lowestPrice = Infinity
  let drinksApart = true
  for (const { id } of active || []) {
    const menu = menus[String(id)]
    if (!menu) return undefined
    drinksApart &&= drinksChargedApart(menu)
    const price = priceValue(menu)
    if (price > 0 && price < lowestPrice) {
      lowestPrice = price
      cheapest = menu
    }
  }
  return cheapest && { price: formatMenuPrice(cheapest.price), minimum: cheapest.settings.min_party_size, drinksApart }
}

export function pricedGroupMenus(): PublicMenu[] {
  const { groupMenus } = prerenderData()
  return (groupMenus || []).map((item) => initialGroupMenu(item.id)).filter((menu): menu is PublicMenu => !!menu && priceValue(menu) > 0)
}

// ", a partir de 6 personas"; empty when the menu has no minimum.
export const partyFrom = (minimum: number, lang: Lang) => minimum > 1 ? (lang === 'es' ? `, a partir de ${minimum} personas` : `, for ${minimum} people or more`) : ''

export const joinList = (items: string[], lang: Lang) => new Intl.ListFormat(lang === 'es' ? 'es' : 'en-GB').format(items)

export type GroupMenuCourse = { id: number; title: string; dishes: string[]; more: number }

// Name the backoffice gives to a dish nobody has filled in yet.
const UNNAMED_DISH = 'nuevo plato'

// One catalog row can hold several options, one per line, under a "choose:" line.
const dishNames = (title: string) => title.split('\n')
  .map((line) => line.replace(/^\s*-\s*/, '').replace(/\s+/g, ' ').replace(/[\s.]+$/, '').trim())
  .filter((line) => line && !line.endsWith(':'))

export function groupMenuCourses(menu: PublicMenu, lang: Lang, mains: number): GroupMenuCourse[] {
  return getMenuViewSections(menu).map((section) => {
    const names = section.dishes
      .filter((dish) => dish.descripcion.toLowerCase() !== UNNAMED_DISH)
      .flatMap((dish) => {
        const extra = dish.supplement_enabled && Number(dish.supplement_price) > 0 ? ` (+\u2060${euros(Number(dish.supplement_price), lang)})` : ''
        const price = menu.menu_type === MENU_TYPE_A_LA_CARTE_GROUP && dish.price != null ? ` (${euros(dish.price, lang)})` : ''
        return dishNames(localized(dish.descripcion, dish.descripcion_english, lang)).map((name) => name + price + extra)
      })
    const limit = section.kind === 'entrantes' ? 2 : section.kind === 'postres' ? 4 : mains
    return { id: section.id, title: localized(section.title, section.title_english, lang), dishes: names.slice(0, limit), more: Math.max(0, names.length - limit) }
  }).filter((course) => course.dishes.length > 0)
}
