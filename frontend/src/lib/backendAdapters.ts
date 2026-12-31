import type {
  Dish,
  MenuResponse,
  MenuSectionCta,
  MenuVisibility,
  PublicMenu,
  PublicMenuDish,
  PublicMenuSection,
  PublicMenuSettings,
  PublicMenuSpecialSection,
  PublicMenuSpecialDate,
  PublicMenuSpecialCta,
  PublicMenuSpecialPrincipal,
  PublicMenuType,
} from './types'
import {
  normalizeMenuType,
  MENU_TYPE_CLOSED_CONVENTIONAL,
  MENU_TYPE_SPECIAL,
} from './menuTypeCodes'

function toText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number') return String(value)
  return ''
}

function toBool(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (normalized === '1' || normalized === 'true' || normalized === 'yes') return true
    if (normalized === '0' || normalized === 'false' || normalized === 'no') return false
  }
  return null
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => toText(item)).filter(Boolean)
  }
  if (typeof value === 'string') {
    const single = value.trim()
    return single ? [single] : []
  }
  return []
}

function toNumberOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value.trim().replace(',', '.'))
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = toNumberOrNull(value)
  return parsed === null ? fallback : parsed
}

// Coordination id: special_menu_sections_v1
// Backend returns sections as an array of {id, title, image_url, position}.
// We sort by position ascending so the renderer can trust display order.
function toPublicMenuSpecialSections(value: unknown): PublicMenuSpecialSection[] {
  if (!Array.isArray(value)) return []
  const sections: PublicMenuSpecialSection[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const id = toNumberOrNull(item.id)
    if (id == null) continue
    sections.push({
      id,
      title: toText(item.title),
      image_url: toText(item.image_url),
      position: toNumber(item.position, sections.length),
      price: toNumberOrNull(item.price),
      principales: toPublicMenuSpecialPrincipales(item.principales),
    })
  }
  return sections.sort((a, b) => a.position - b.position)
}

// Coordination id: special_menu_principales_v1
function toPublicMenuSpecialPrincipales(value: unknown): PublicMenuSpecialPrincipal[] {
  if (!Array.isArray(value)) return []
  const out: PublicMenuSpecialPrincipal[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Record<string, unknown>
    const dishId = toNumberOrNull(item.dish_id)
    const title = toText(item.title)
    if (dishId == null || dishId <= 0 || !title) continue
    out.push({ dish_id: dishId, title })
  }
  return out
}

// Coordination id: special_menu_cta_v1 - keep the backend-resolved button only
// when it is switched on and has a destination.
function toPublicMenuSpecialCta(value: unknown): PublicMenuSpecialCta | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const href = toText(item.href)
  if (toBool(item.enabled) !== true || !href) return null
  const action = toText(item.action)
  return {
    enabled: true,
    label: toText(item.label) || 'RESERVAR',
    action: action === 'menu' || action === 'whatsapp' ? action : 'reservas',
    href,
    opens_new_tab: toBool(item.opens_new_tab) === true,
    target_date: toText(item.target_date) || undefined,
  }
}

// Coordination id: special_menu_price_date_v1
function toPublicMenuSpecialDate(value: unknown): PublicMenuSpecialDate | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const id = toNumberOrNull(item.id)
  const date = toText(item.date)
  if (id == null || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  return {
    id,
    date,
    title: toText(item.title),
    is_active: toBool(item.is_active) === true,
    prereserva_enabled: toBool(item.prereserva_enabled) === true,
  }
}

// Coordination id: special_menu_visibility_v1
// Same dropdown as the food-type settings: only two known values.
function normalizeWebPlacement(value: unknown): string {
  return toText(value) === 'independent_section' ? 'independent_section' : 'inside_menus'
}

function toRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>
  return {}
}

// Coordination id: menu_type_numeric_codes_v1
// The backend answers with a numeric `menu_type` code and still tolerates the
// legacy strings during the transition window, so normalization lives in the
// shared menuTypeCodes map (a numeric code maps to itself, a legacy token maps
// to its code). Anything unrecognised becomes MENU_TYPE_UNKNOWN (0).
function normalizePublicMenuType(value: unknown): PublicMenuType {
  return normalizeMenuType(value)
}

// Coordination id: special_menu_minimal_payload_v1
// GET /api/menus/{id} answers special menus with a minimal payload that omits
// `menu_type` and the conventional fields (see handlePublicMenuByID). The
// special sections/image are the only stable discriminator in that shape, so
// infer the type instead of letting the router fall back to the closed
// conventional template and read missing fields.
function inferPublicMenuType(record: Record<string, unknown>): PublicMenuType {
  const explicit = record.menu_type
  if (explicit !== null && explicit !== undefined && String(explicit).trim() !== '') {
    return normalizePublicMenuType(explicit)
  }
  const looksSpecial =
    Object.prototype.hasOwnProperty.call(record, 'special_menu_sections') ||
    Object.prototype.hasOwnProperty.call(record, 'special_menu_image_url')
  // Falls back to MENU_TYPE_SPECIAL (code 6), not the string 'special'.
  return looksSpecial ? MENU_TYPE_SPECIAL : MENU_TYPE_CLOSED_CONVENTIONAL
}

function normalizePublicMenuDish(value: unknown): PublicMenuDish | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  const title = toText(record.title)
  if (!title) return null
  const fotoUrl = toText(record.foto_url)
  const imageUrl = toText(record.image_url)
  const resolvedImage = fotoUrl || imageUrl

  return {
    id: Math.max(0, Math.trunc(toNumber(record.id, 0))),
    title,
    description: toText(record.description),
    description_enabled: toBool(record.description_enabled) === true,
    foto_url: resolvedImage,
    image_url: resolvedImage,
    allergens: toStringArray(record.allergens),
    supplement_enabled: toBool(record.supplement_enabled) === true,
    supplement_price: toNumberOrNull(record.supplement_price),
    price: toNumberOrNull(record.price),
    active: toBool(record.active) !== false,
    position: Math.max(0, Math.trunc(toNumber(record.position, 0))),
    title_english: toText(record.title_english) || undefined,
    description_english: toText(record.description_english) || undefined,
  }
}

function normalizePublicMenuSection(value: unknown): PublicMenuSection | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  const title = toText(record.title)
  if (!title) return null
  const displayTitle = toText(record.display_title) || title

  const dishesRaw = Array.isArray(record.dishes) ? record.dishes : []
  const dishes: PublicMenuDish[] = []
  for (const dish of dishesRaw) {
    const normalizedDish = normalizePublicMenuDish(dish)
    if (normalizedDish) dishes.push(normalizedDish)
  }

  return {
    id: Math.max(0, Math.trunc(toNumber(record.id, 0))),
    title,
    display_title: displayTitle,
    subtitle: toText(record.subtitle) || undefined,
    tab_label: toText(record.tab_label) || undefined,
    kind: toText(record.kind) || 'custom',
    position: Math.max(0, Math.trunc(toNumber(record.position, 0))),
    annotations: toStringArray(record.annotations),
    cta: normalizeMenuSectionCta(record.cta),
    dishes,
    title_english: toText(record.title_english) || undefined,
    display_title_english: toText(record.display_title_english) || undefined,
    subtitle_english: toText(record.subtitle_english) || undefined,
    tab_label_english: toText(record.tab_label_english) || undefined,
    annotations_english: toStringArray(record.annotations_english),
  }
}

// Coordination id: menu_section_cta_v1 - only enabled buttons with a site path.
function normalizeMenuSectionCta(value: unknown): MenuSectionCta | undefined {
  const record = toRecord(value)
  const href = toText(record.href)
  if (record.enabled !== true || !href.startsWith('/')) return undefined
  return { enabled: true, label: toText(record.label), target: toText(record.target), href }
}

function normalizePublicMenuSettings(value: unknown): PublicMenuSettings {
  const record = toRecord(value)
  const optionsRaw = Array.isArray(record.beverage_options) ? record.beverage_options : []
  const beverageOptions = []
  for (const raw of optionsRaw) {
    const option = toRecord(raw)
    const name = toText(option.name)
    if (!name) continue
    beverageOptions.push({
      id: Math.trunc(toNumber(option.id, 0)) || undefined,
      slug: toText(option.slug),
      name,
      is_custom: toBool(option.is_custom) === true,
      selected: toBool(option.selected) !== false,
    })
  }
  return {
    included_coffee: toBool(record.included_coffee) === true,
    beverage: toRecord(record.beverage),
    beverage_options: beverageOptions,
    comments: toStringArray(record.comments),
    important_info: toStringArray(record.important_info),
    min_party_size: Math.max(1, Math.trunc(toNumber(record.min_party_size, 1))),
    main_dishes_limit: toBool(record.main_dishes_limit) === true,
    main_dishes_limit_number: Math.max(1, Math.trunc(toNumber(record.main_dishes_limit_number, 1))),
    comments_english: toStringArray(record.comments_english),
    important_info_english: toStringArray(record.important_info_english),
  }
}

export function normalizePublicMenu(value: unknown): PublicMenu {
  const record = toRecord(value)

  const id = Math.trunc(toNumber(record.id, 0))
  const title = toText(record.menu_title)
  const slug = toText(record.slug)
  const sectionsRaw = Array.isArray(record.sections) ? record.sections : []
  const sections: PublicMenuSection[] = []
  for (const section of sectionsRaw) {
    const normalizedSection = normalizePublicMenuSection(section)
    if (normalizedSection) sections.push(normalizedSection)
  }

  const principalesRecord = toRecord(record.principales)
  const legacySource = toText(record.legacy_source_table)

  return {
    id,
    slug,
    seo_slug: toText(record.seo_slug) || undefined,
    seo_title: toText(record.seo_title) || undefined,
    seo_title_english: toText(record.seo_title_english) || undefined,
    seo_description: toText(record.seo_description) || undefined,
    seo_description_english: toText(record.seo_description_english) || undefined,
    seo_h1: toText(record.seo_h1) || undefined,
    seo_h1_english: toText(record.seo_h1_english) || undefined,
    seo_intro: toText(record.seo_intro) || undefined,
    seo_intro_english: toText(record.seo_intro_english) || undefined,
    seo_faq: toText(record.seo_faq) || undefined,
    seo_faq_english: toText(record.seo_faq_english) || undefined,
    local_intent_title: toText(record.local_intent_title) || undefined,
    local_intent_title_english: toText(record.local_intent_title_english) || undefined,
    local_intent_text: toText(record.local_intent_text) || undefined,
    local_intent_text_english: toText(record.local_intent_text_english) || undefined,
    local_intent_conditions: toText(record.local_intent_conditions) || undefined,
    local_intent_conditions_english: toText(record.local_intent_conditions_english) || undefined,
    menu_title: title,
    menu_type: inferPublicMenuType(record),
    price: toText(record.price),
    active: toBool(record.active) !== false,
    menu_subtitle: toStringArray(record.menu_subtitle),
    entrantes: toStringArray(record.entrantes),
    principales: {
      titulo_principales: toText(principalesRecord.titulo_principales) || 'Principal a elegir',
      items: toStringArray(principalesRecord.items),
    },
    postre: toStringArray(record.postre),
    settings: normalizePublicMenuSettings(record.settings),
    sections,
    show_dish_images: toBool(record.show_dish_images) === true,
    show_section_tabs: toBool(record.show_section_tabs) === true,
    special_menu_image_url: toText(record.special_menu_image_url),
    // Coordination id: special_menu_sections_v1
    special_menu_sections: toPublicMenuSpecialSections(record.special_menu_sections),
    special_date: toPublicMenuSpecialDate(record.special_date),
    special_cta: toPublicMenuSpecialCta(record.special_cta),
    // Coordination id: special_menu_completo_v1
    completo: toBool(record.completo) === true,
    // Coordination id: special_menu_schedule_v1
    page_state: (['open', 'full', 'alternative'] as const).find((state) => state === record.page_state),
    alternative_text: toText(record.alternative_text) || undefined,
    alternative_text_english: toText(record.alternative_text_english) || undefined,
    // Coordination id: special_menu_visibility_v1
    web_placement: normalizeWebPlacement(record.web_placement),
    menu_public_active: toBool(record.menu_public_active) !== false,
    show_menu_preview_image: toBool(record.show_menu_preview_image) === true,
    menu_preview_image_url: toText(record.menu_preview_image_url),
    legacy_source_table: legacySource || undefined,
    created_at: toText(record.created_at),
    modified_at: toText(record.modified_at),
    menu_title_english: toText(record.menu_title_english) || undefined,
    menu_subtitle_english: toStringArray(record.menu_subtitle_english),
    weekdays: normalizePublicMenuWeekdays(record.weekdays),
    weekdays_available: toStringArray(record.weekdays_available),
    // Coordination id: menu_slider_mode_v1 (backoffice slider config -> public hero slider)
    slider_mode: normalizeSliderMode(record.slider_mode),
    slider_images: Array.isArray(record.slider_images) ? toStringArray(record.slider_images) : undefined,
  }
}

const SLIDER_MODES = ['default', 'custom', 'both', 'hidden'] as const

function normalizeSliderMode(value: unknown): PublicMenu['slider_mode'] {
  const mode = toText(value) as NonNullable<PublicMenu['slider_mode']>
  return SLIDER_MODES.includes(mode) ? mode : undefined
}

// Coordination id: menu_weekday_availability_v1 (backend payload -> client SDK).
function normalizePublicMenuWeekdays(value: unknown): Record<string, boolean> | undefined {
  if (!value || typeof value !== 'object') return undefined
  const record = value as Record<string, unknown>
  const out: Record<string, boolean> = {}
  let sawKey = false
  for (const key of ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']) {
    if (Object.prototype.hasOwnProperty.call(record, key)) {
      out[key] = toBool(record[key]) === true
      sawKey = true
    }
  }
  return sawKey ? out : undefined
}

function normalizeDish(value: unknown): Dish | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  const descripcion = toText(record.descripcion)
  if (!descripcion) return null
  return {
    descripcion,
    alergenos: toStringArray(record.alergenos),
    description: toText(record.description),
    description_enabled: toBool(record.description_enabled) === true,
    supplement_enabled: toBool(record.supplement_enabled) === true,
    supplement_price: toNumberOrNull(record.supplement_price),
    price: toNumberOrNull(record.price),
    active: toBool(record.active) !== false,
    foto_url: toText(record.foto_url) || null,
    image_url: toText(record.image_url) || null,
    descripcion_english: toText(record.descripcion_english) || null,
    description_english: toText(record.description_english) || null,
  }
}

function normalizeDishes(value: unknown): Dish[] {
  if (!Array.isArray(value)) return []
  const dishes: Dish[] = []
  for (const item of value) {
    const normalized = normalizeDish(item)
    if (normalized) dishes.push(normalized)
  }
  return dishes
}

export function normalizeMenuResponse(data: unknown): MenuResponse {
  const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  return {
    success: true,
    entrantes: normalizeDishes(record.entrantes),
    principales: normalizeDishes(record.principales),
    arroces: normalizeDishes(record.arroces),
    precio: toText(record.precio),
  }
}

export function normalizeMenuVisibilityResponse(data: unknown): MenuVisibility {
  const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const next: MenuVisibility = {}

  const modern = record.menuVisibility
  if (modern && typeof modern === 'object' && !Array.isArray(modern)) {
    for (const [rawKey, rawValue] of Object.entries(modern as Record<string, unknown>)) {
      const key = rawKey.trim().toLowerCase()
      if (!key) continue
      const value = toBool(rawValue)
      if (value === null) continue
      next[key] = value
    }
  }

  const legacy = record.menus
  if (Array.isArray(legacy)) {
    for (const row of legacy) {
      if (!row || typeof row !== 'object') continue
      const menuKey = toText((row as Record<string, unknown>).menu_key).toLowerCase()
      if (!menuKey) continue
      const isActive = toBool((row as Record<string, unknown>).is_active)
      if (isActive === null) continue
      next[menuKey] = isActive
    }
  }

  return next
}

export function normalizePublicMenusResponse(data: unknown): PublicMenu[] {
  const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const rows = Array.isArray(record.menus) ? record.menus : []
  const menus: PublicMenu[] = []

  for (const row of rows) {
    const normalized = normalizePublicMenu(row)
    if (normalized.id <= 0 || !normalized.menu_title) continue
    menus.push(normalized)
  }

  return menus
}
