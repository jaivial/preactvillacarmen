import { euros } from '../routes/client/menuPublicHelpers'
import type { PublicMenu, PublicBeverageOption } from './types'

/**
 * Pure helper that renders the parenthetical beverage line shown on
 * the public menu routes (MenusDeGruposCarta + MenuCartaConvencional).
 *
 * Previously each route carried its own copy of this logic; the
 * parenthetical list of allowed beverages was hard to keep in sync and
 * the per-route duplication hid the live `beverage_options` wiring
 * from unit tests.
 *
 * Contract (Spanish):
 *   - `beverage.type === 'ilimitada'`           -> `Bebida ilimitada`
 *   - `beverage.type === 'opcion' | 'option'`   -> `Opción de bebida ilimitada`
 *   - otherwise (incl. `no_incluida`)           -> `Bebida no incluida`
 * When `settings.beverage_options` is non-empty, every selected
 * beverage name is appended inside `(...)`. Both defaults and custom
 * (operator-created) beverages are rendered.
 */

export type BeverageNoteLang = 'es' | 'en'

const LABELS: Record<string, Record<BeverageNoteLang, string>> = {
  ilimitada: {
    es: 'Bebida ilimitada',
    en: 'Unlimited drinks',
  },
  opcion: {
    es: 'Opción de bebida ilimitada',
    en: 'Optional unlimited drinks',
  },
  no_incluida: {
    es: 'Bebida no incluida',
    en: 'Drinks not included',
  },
}

function normalizeBeverageType(raw: unknown): 'ilimitada' | 'opcion' | 'no_incluida' {
  const t = String(raw || 'no_incluida').toLowerCase().trim()
  if (t === 'ilimitada') return 'ilimitada'
  if (t === 'opcion' || t === 'option') return 'opcion'
  return 'no_incluida'
}

function selectedBeverageNames(options: PublicBeverageOption[] | undefined): string[] {
  if (!Array.isArray(options)) return []
  return options
    .filter((option) => option && option.selected !== false)
    .map((option) => String(option?.name || '').trim())
    .filter(Boolean)
}

export function drinksChargedApart(menu: PublicMenu): boolean {
  const beverage = menu.settings.beverage
  return normalizeBeverageType(beverage.type) !== 'ilimitada' || Number(beverage.price_per_person) > 0
    || (beverage.has_supplement === true && Number(beverage.supplement_price) > 0)
}

// Default drinks of the backoffice; custom ones keep the name they were given.
const DRINK_NAMES: Record<string, Record<BeverageNoteLang, string>> = {
  agua: { es: 'agua', en: 'water' },
  refrescos: { es: 'refrescos', en: 'soft drinks' },
  vino: { es: 'vino', en: 'wine' },
  'cerveza de barril': { es: 'cerveza de barril', en: 'draught beer' },
}

/**
 * Drinks of a closed group menu in one sentence, with the price of the
 * unlimited option, which the menu pages offer for the whole table. Coordination id: group_menu_reference_v1
 */
export function groupMenuDrinks(menu: PublicMenu, lang: BeverageNoteLang): string {
  const es = lang === 'es'
  const beverage = menu.settings.beverage
  const type = normalizeBeverageType(beverage.type)
  if (type === 'no_incluida') return es ? 'No incluidas.' : 'Not included.'
  const names = selectedBeverageNames(menu.settings.beverage_options).map((name) => DRINK_NAMES[name.toLowerCase()]?.[lang] || name)
  const price = Number(beverage.price_per_person)
  const extra = price > 0 ? (es ? ` por ${euros(price, lang)} más por persona, a mesa completa` : ` for ${euros(price, lang)} more per person, for the whole table`) : ''
  const list = names.length ? `: ${names.join(', ')}` : ''
  const supplement = Number(beverage.supplement_price)
  const supplementNote = type === 'ilimitada' && beverage.has_supplement === true && supplement > 0
    ? es ? ` Suplemento de bebida: ${euros(supplement, lang)}.` : ` Drinks supplement: ${euros(supplement, lang)}.`
    : ''
  const label = type === 'ilimitada' ? LABELS.ilimitada[lang]
    : es ? 'No incluidas. Opción de bebida ilimitada' : 'Not included. Optional unlimited drinks'
  return `${label}${extra}${list}.${supplementNote}`
}

export function menuBeverageNote(menu: PublicMenu, lang: BeverageNoteLang = 'es'): string {
  const type = normalizeBeverageType(menu.settings?.beverage?.type)
  const names = selectedBeverageNames(menu.settings?.beverage_options)
  const label = LABELS[type][lang] || LABELS.no_incluida[lang]
  if (type === 'no_incluida') return label
  if (names.length === 0) return label
  return `${label} (${names.join(', ')})`
}
