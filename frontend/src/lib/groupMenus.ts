import { getMenuViewSections, formatMenuPrice } from '../routes/client/menuPublicHelpers'
import { localized, type Lang } from './i18n'
import { prerenderData } from './prerenderData'
import type { GroupMenuDisplay, PublicMenu } from './types'

// Coordination id: group_menu_reference_v1 - everything the public pages say
// about the group menus (price, minimum, dishes) is read from the catalog.

// minimum is 1 when the menu sets none (backendAdapters).
export type GroupMenuFrom = { price: string; minimum: number }

const priceValue = (menu: PublicMenu) => Number(String(menu.price || '').replace(',', '.'))

// Cheapest active menu with a price. Undefined means no page may quote one: no
// active menus, no prices, or a menu whose price could not be read.
export function groupMenuFrom(active: GroupMenuDisplay[] | null | undefined, menus: Record<string, PublicMenu>): GroupMenuFrom | undefined {
  const list = (active || []).map((item) => menus[String(item.id)])
  if (list.some((menu) => !menu)) return undefined
  const cheapest = list
    .filter((menu) => priceValue(menu) > 0)
    .sort((a, b) => priceValue(a) - priceValue(b))[0]
  return cheapest && { price: formatMenuPrice(cheapest.price), minimum: cheapest.settings.min_party_size }
}

export function pricedGroupMenus(): PublicMenu[] {
  const { groupMenus, menus } = prerenderData()
  return (groupMenus || []).map((item) => menus[String(item.id)]).filter((menu) => menu && priceValue(menu) > 0)
}

export const euros = (price: string | number, lang: Lang) => {
  const value = formatMenuPrice(String(price))
  return lang === 'es' ? `${value.replace('.', ',')} €` : `€${value}`
}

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
        const extra = dish.supplement_enabled && Number(dish.supplement_price) > 0 ? ` (+${euros(Number(dish.supplement_price), lang)})` : ''
        return dishNames(localized(dish.descripcion, dish.descripcion_english, lang)).map((name) => name + extra)
      })
    const limit = section.kind === 'entrantes' ? 2 : section.kind === 'postres' ? 4 : mains
    return { id: section.id, title: localized(section.title, section.title_english, lang), dishes: names.slice(0, limit), more: Math.max(0, names.length - limit) }
  }).filter((course) => course.dishes.length > 0)
}
