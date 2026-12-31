export type MenuVisibility = Record<string, boolean>

export type Dish = {
  id?: number
  descripcion: string
  alergenos: string[]
  description?: string | null
  description_enabled?: boolean
  supplement_enabled?: boolean
  supplement_price?: number | null
  price?: number | null
  active?: boolean
  foto_url?: string | null
  image_url?: string | null
  descripcion_english?: string | null
  description_english?: string | null
}

export type MenuResponse = {
  success: true
  entrantes: Dish[]
  principales: Dish[]
  arroces: Dish[]
  precio: string
}

export type MenuVisibilityResponse = {
  success: true
  menuVisibility: MenuVisibility
}

export type PostresResponse = {
  success: true
  postres: Dish[]
}

export type GroupMenuDisplay = MenuPublicSEO & {
  id: number
  slug?: string | null
  menu_title: string
  menu_title_english?: string
  price: number
  included_coffee: boolean
  menu_subtitle: unknown
  entrantes: unknown
  entrantes_english?: string[]
  principales: unknown
  principales_english?: { items?: string[]; titulo_principales?: string }
  postre: unknown
  beverage: unknown
  comments: unknown
  min_party_size: number
  main_dishes_limit: boolean
  main_dishes_limit_number: number
  created_at: string
  // Coordination id: special_menu_group_booking_v1
  // A special-type menu (menu_type = MENU_TYPE_SPECIAL, code 6) offered as a
  // group menu. Its principales.items is pre-populated with the dishes of its
  // image sections, so the group-menu main courses block is reused as-is.
  special_group_menu_enabled?: boolean
  // Same coordination id: those main courses are mandatory for the booking, so
  // the wizard must not let the guest skip them.
  special_principales_required?: boolean
}

export type GroupMenusDisplayResponse = {
  success: true
  count: number
  menus: GroupMenuDisplay[]
}

// Coordination id: menu_type_numeric_codes_v1
// `menus.menu_type` is a NUMERIC code (not a string). The meaning of every code
// is documented in `lib/menuTypeCodes.ts`, the single source of truth:
//   0 = unknown | 1 = closed_conventional | 2 = closed_group | 3 = a_la_carte
//   4 = a_la_carte_group | 5 = a_la_carte_time | 6 = special
// Import the MENU_TYPE_* constants instead of writing bare numbers.
export type PublicMenuType = number

export type PublicMenuDish = {
  id: number
  title: string
  description: string
  description_enabled?: boolean
  foto_url?: string
  image_url?: string
  allergens: string[]
  supplement_enabled: boolean
  supplement_price: number | null
  price: number | null
  active?: boolean
  position: number
  title_english?: string
  description_english?: string
}

export type PublicMenuSection = {
  id: number
  title: string
  display_title?: string
  subtitle?: string
  tab_label?: string
  kind: string
  // Coordination id: dessert_section_source_v1
  // "general" -> the dishes are mirrored from the general desserts carta
  // (edited only in the backoffice at /app/comida/postres); "custom" -> the
  // section owns its own list. The payload already carries the resolved dishes,
  // so this field is informational for the public UI.
  dessert_source?: string
  position: number
  annotations: string[]
  cta?: MenuSectionCta
  dishes: PublicMenuDish[]
  title_english?: string
  display_title_english?: string
  subtitle_english?: string
  tab_label_english?: string
  annotations_english?: string[]
}

export type PublicBeverageOption = {
  id?: number
  slug: string
  name: string
  is_custom?: boolean
  selected?: boolean
}

export type PublicMenuSettings = {
  included_coffee: boolean
  beverage: Record<string, unknown>
  beverage_options: PublicBeverageOption[]
  comments: string[]
  important_info: string[]
  min_party_size: number
  main_dishes_limit: boolean
  main_dishes_limit_number: number
  comments_english?: string[]
  important_info_english?: string[]
}

// Coordination id: menu_public_seo_v1
// Optional editor-controlled SEO; empty values retain the existing public fallbacks.
export type MenuPublicSEO = {
  seo_slug?: string
  seo_title?: string
  seo_title_english?: string
  seo_description?: string
  seo_description_english?: string
  seo_h1?: string
  seo_h1_english?: string
  // Coordination id: menu_seo_content_v1
  seo_intro?: string
  seo_intro_english?: string
  seo_faq?: string
  seo_faq_english?: string
  // Coordination id: menu_local_intent_content_v1 - local-intent block copy.
  local_intent_title?: string
  local_intent_title_english?: string
  local_intent_text?: string
  local_intent_text_english?: string
  local_intent_conditions?: string
  local_intent_conditions_english?: string
}

// Coordination id: cafes_page_seo_v1 - SEO of /cafes, same fields as a menu (no slug).
export type CafesPageSEO = Omit<MenuPublicSEO, 'seo_slug'>

// Coordination id: menu_section_cta_v1 - button under a menu section; href is a
// whitelisted public path resolved by the backend.
export type MenuSectionCta = { enabled: boolean; label: string; target: string; href: string }

export type PublicMenu = MenuPublicSEO & {
  id: number
  slug: string
  menu_title: string
  menu_type: PublicMenuType
  price: string
  active: boolean
  menu_subtitle: string[]
  entrantes: string[]
  principales: {
    titulo_principales: string
    items: string[]
  }
  postre: string[]
  settings: PublicMenuSettings
  sections: PublicMenuSection[]
  special_menu_image_url: string
  // Coordination id: special_menu_sections_v1
  // Ordered list of image sections rendered below the hero on a special
  // menu. Each section has an optional title and an image URL.
  special_menu_sections: PublicMenuSpecialSection[]
  // Coordination id: special_menu_price_date_v1
  special_date?: PublicMenuSpecialDate | null
  // Coordination id: special_menu_cta_v1 - only present when enabled.
  special_cta?: PublicMenuSpecialCta | null
  // Coordination id: special_menu_visibility_v1
  // Per-menu placement / visibility, parallel to the food-type settings
  // exposed in the sidebar payload.
  web_placement: string
  menu_public_active: boolean
  show_menu_preview_image: boolean
  menu_preview_image_url: string
  legacy_source_table?: string
  show_dish_images: boolean
  // Coordination id: menu_section_tabs_flag
  show_section_tabs?: boolean
  created_at: string
  modified_at: string
  menu_title_english?: string
  menu_subtitle_english?: string[]
  slider_mode?: 'default' | 'custom' | 'both' | 'hidden'
  slider_images?: string[]
  // Coordination id: special_menu_completo_v1 - red "COMPLETO" ribbon when the
  // backoffice flags the special menu as full.
  completo?: boolean
  // Coordination id: special_menu_schedule_v1 - only on special menus with
  // dates. "alternative" shows alternative_text instead of the menu.
  page_state?: 'open' | 'full' | 'alternative'
  alternative_text?: string
  alternative_text_english?: string
  // Coordination id: menu_weekday_availability_v1
  // Weekly availability calendar persisted per menu in the backend. The client
  // SDK uses it to know which weekday a booking falls on and which menu is
  // served by default that day.
  weekdays?: Record<string, boolean>
  weekdays_available?: string[]
}

// Coordination id: special_menu_sections_v1
// Public, read-only shape of one special-menu image section.
export type PublicMenuSpecialSection = {
  id: number
  title: string
  image_url: string
  position: number
  // Coordination id: special_menu_price_date_v1 - null when not priced.
  price: number | null
  // Coordination id: special_menu_principales_v1 - empty = no principales
  // (toggle off or nothing added, both treated the same).
  principales: PublicMenuSpecialPrincipal[]
}

// Coordination id: special_menu_principales_v1 - one dish guests can pick.
export type PublicMenuSpecialPrincipal = {
  dish_id: number
  title: string
}

// Coordination id: special_menu_cta_v1 - button below the special sections.
// `href` is absolute on the restaurant website (or a wa.me link), resolved by
// the backend from the restaurant contact config.
export type PublicMenuSpecialCta = {
  enabled: boolean
  label: string
  action: 'menu' | 'whatsapp' | 'reservas'
  href: string
  opens_new_tab: boolean
  target_date?: string
}

// Coordination id: special_menu_price_date_v1 - special day of a special menu.
export type PublicMenuSpecialDate = {
  id: number
  date: string
  title: string
  is_active: boolean
  prereserva_enabled: boolean
}

export type PublicMenusResponse = {
  success: true
  count: number
  menus: PublicMenu[]
}

export type Vino = {
  num: number
  nombre: string
  precio: number
  descripcion: string
  bodega: string
  denominacion_origen: string
  tipo: string
  graduacion: number
  anyo: string
  active: 0 | 1
  has_foto: boolean
  foto_url?: string
  nombre_english?: string
  descripcion_english?: string
  bodega_english?: string
  denominacion_origen_english?: string
  tipo_english?: string
}

export type VinosResponse = {
  success: true
  vinos: Vino[]
}

// Coordination id: seo_item_routes_v1 - una ruta publica por plato de carta y
// por vino. El backend decide cuales existen (platos y vinos activos) y envia
// el slug ya generado, de modo que el frontend solo tiene que publicarlos.
export type SeoItemRoute = {
  id: number
  entity_type: 'dish' | 'wine'
  entity_id: number
  legacy_num: number
  slug: string
  path: string
  name: string
  name_en: string
  description: string
  description_en: string
  price: number | null
  allergens: string[] | null
  photo: string
  section: string
  menu_title: string
  menu_path: string
  tipo: string
  bodega: string
  denominacion_origen: string
  graduacion: number | null
  anyo: string
  seo_title: string
  seo_description: string
  active: boolean
  has_content: boolean
  updated_at: string
}

export type SeoItemRoutesResponse = {
  success: true
  items: SeoItemRoute[]
  // Coordination id: seo_item_unavailable_v1
  unavailable?: SeoItemRoute[]
  redirects?: Record<string, string>
  gone?: string[]
}

export type ApiError = {
  success: false
  message: string
}

export type ClosedDaysResponse = {
  success: true
  closed_days: string[]
  opened_days: string[]
}

export type MonthAvailabilityDay = {
  dailyLimit: number
  totalPeople: number
  freeBookingSeats: number
}

export type MonthAvailabilityResponse = {
  success: true
  month: number
  year: number
  availability: Record<string, MonthAvailabilityDay>
}

export type RiceTypesResponse = {
  success: true
  riceTypes: string[]
  riceTypesEnglish?: string[]
}

export type DailyLimitResponse = {
  success: true
  date: string
  dailyLimit: number
  totalPeople: number
  freeBookingSeats: number
}

export type MesasDeDosResponse = {
  success: true
  disponibilidadDeDos: boolean
  limiteMesasDeDos: number
  mesasDeDosReservadas: number
}

export type HourSlot = {
  status: 'available' | 'limited' | 'full' | 'closed' | string
  capacity: number
  totalCapacity?: number
  bookings: number
  percentage: number
  completion: number
  isClosed: boolean
}

export type HourDataResponse = {
  success: true
  hourData: Record<string, HourSlot>
  activeHours: string[]
  isDefaultData?: boolean
  dailyLimit?: number
  totalPeople?: number
  date?: string
  /** When false, there is no per-hour capacity cap: clients may book any active hour
   *  as long as the daily limit still has room. Defaults to true (backward compat). */
  hourSplitEnabled?: boolean
  percentages?: Record<string, number>
}

export type SalonCondesaResponse = {
  success: true
  state: number
}

export type ReservationDayContextFloor = {
  id: number
  floorNumber: number
  name: string
  isGround: boolean
  active: boolean
  maxAforo?: number
  occupancy?: number
  remaining?: number
}

export type ReservationDayContextSalon = {
  id: number
  name: string
  capacityLimit?: number
  occupancy?: number
  remaining?: number
}

export type ReservationDayContextLocationFloor = {
  id: number
  floorNumber: number
  name: string
  isGround: boolean
  salons: ReservationDayContextSalon[]
}

export type ReservationDayContextLocationBooking = {
  allowFloorReservation: boolean
  allowSalonReservation: boolean
  floors: ReservationDayContextLocationFloor[]
}

export type ReservationDayContextResponse = {
  success: true
  date: string
  openingMode: 'both' | 'morning' | 'night'
  morningHours: string[]
  nightHours: string[]
  floors: ReservationDayContextFloor[]
  activeFloors: ReservationDayContextFloor[]
  locationBooking?: ReservationDayContextLocationBooking
  /** Resolved mobility setting for this date (global default with the per-day
   *  override applied; the concrete day wins). Coordination id: mobility_day_override_v1 */
  mobility_enabled?: boolean
  /** Resolved guest-count toggles for this date (active special date wins,
   *  otherwise all true). Coordination id: guest_count_flags_v1 */
  ask_adults?: boolean
  ask_high_chairs?: boolean
  ask_baby_strollers?: boolean
}

export type ValidGroupMenusForPartySizeResponse = {
  success: true
  hasValidMenus: boolean
  count: number
  menus: GroupMenuDisplay[]
}

export type InsertBookingResponse = {
  success: boolean
  message?: string
  booking_id?: number
  error_code?: string
  whatsapp_warning?: string
  whatsapp_sent?: boolean
}

// Lightweight menu data for the sidebar burger nav.
export type SidebarMenu = MenuPublicSEO & {
  id: number
  slug: string
  menu_title: string
  menu_type: PublicMenuType
  active: boolean
  // Coordination id: special_menu_visibility_v1
  web_placement?: string
  legacy_source_table?: string
  // Coordination id: special_menu_completo_v1
  completo?: boolean
}

// Lightweight menu data for the homepage cards section.
export type HomeMenu = MenuPublicSEO & {
  id: number
  slug: string
  menu_title: string
  menu_title_english?: string
  menu_type: PublicMenuType
  active: boolean
  menu_subtitle: string[]
  menu_subtitle_english?: string[]
  show_menu_preview_image: boolean
  menu_preview_image_url: string
  // Coordination id: special_menu_completo_v1
  completo?: boolean
}

// Response shape for GET /api/menus/{id}.
// Coordination id: special_menu_minimal_payload_v1
// Special menus (code 6) answer with a reduced payload (no `menu_type`/`principales`),
// so consumers must go through fetchMenuByID(), which normalizes the body into
// a complete PublicMenu before it reaches the template router.
export type MenuByIDResponse = {
  success: true
  menu: PublicMenu
}

// Response shape for GET /api/menus/sidebar
// Coordination id: menu_section_public_placement_v1
// (backoffice section visibility -> DB group_menu_sections_v2 -> this payload -> nav)
export type PublicVisibleSection = {
  id: number
  menu_id: number
  title: string
  kind: string
  web_placement: string
  href: string
}

export type MenuSidebarResponse = {
  success: true
  count: number
  menus: SidebarMenu[]
  visible_sections?: PublicVisibleSection[]
  // Coordination id: foodtype_page_visibility_v1
  cafe_page_active: boolean
  bebidas_page_active: boolean
  postres_page_active?: boolean
  vinos_page_active?: boolean
  postres_web_placement?: string
  cafes_web_placement?: string
  vinos_web_placement?: string
  bebidas_web_placement?: string
  cafes_show_prices?: boolean
  bebidas_show_prices?: boolean
  vinos_show_prices?: boolean
}

export type ComidaItem = {
  num: number
  source_type: string
  tipo?: string
  nombre: string
  precio: number
  descripcion: string
  // Coordination id: comida_description_toggle_v1 - false hides the text (kept in the backoffice).
  description_enabled?: boolean
  titulo?: string
  suplemento?: number
  alergenos?: string[]
  active: boolean
  has_foto: boolean
  foto_url?: string
  categoria?: string
  category_id?: number
  category_slug?: string
  nombre_english?: string
  descripcion_english?: string
  titulo_english?: string
  tipo_english?: string
  categoria_english?: string
}

export type ComidaItemsResponse = {
  success: true
  items: ComidaItem[]
  total: number
}

// Response shape for GET /api/menus/home
export type MenuHomeResponse = {
  success: true
  count: number
  menus: HomeMenu[]
}

// Mandatory Menu Types

export type MandatoryMenuDisplay = {
  menuId: number
  menuTitle: string
  menuTitleEnglish?: string
  menuSubtitle: string
  // Coordination id: menu_type_numeric_codes_v1
  // Numeric `menu_type` code for this mandatory menu. Same domain as
  // `menus.menu_type` (see lib/menuTypeCodes.ts), but a DIFFERENT field: the
  // reservation_day_context endpoint emits it under the camelCase key
  // `menuType`. Widen with normalizeMenuType() so the legacy string answers
  // still work while that endpoint is being migrated.
  menuType: PublicMenuType
  entrantes: string[]
  entrantesEnglish?: string[]
  principales: { items: string[]; titulo_principales?: string }
  principalesEnglish?: { items?: string[]; titulo_principales?: string }
  minPartySize: number
  mainDishesLimit: boolean
  mainDishesLimitNumber: number
  price: number
  menuChooseMain: boolean
}

export type MandatoryMenuResponse = {
  date: string
  status: boolean
  mandatory?: boolean
  menus?: MandatoryMenuDisplay[]
}

// Coordination id: special_booking_v1
// Public special-date types. Light shape for the calendar marking / availability
// bypass (SpecialDateSummary) and full shape returned by
// GET /reservations/special-date?date= (SpecialDatePublic).
export type PaymentMethodKey = 'card' | 'bizum' | 'transferencia' | 'efectivo' | 'stripe'

export type SpecialDateSummary = {
  date: string
  is_active: boolean
  prereserva_enabled: boolean
  /** Booked only through WhatsApp. Coordination id: special_date_whatsapp_only_v1 */
  whatsapp_only?: boolean
  /** Every menu of the day is outside its dates. Coordination id: special_menu_schedule_v1 */
  bookings_closed?: boolean
  title: string
  max_per_table_enabled: boolean
  max_per_table?: number | null
  /** Ask the mobility question in the wizard. Coordination id: mobility_issues_v1 */
  mobility_enabled?: boolean
  /** Guest-count toggles. Coordination id: guest_count_flags_v1 */
  ask_adults?: boolean
  ask_high_chairs?: boolean
  ask_baby_strollers?: boolean
}

export type SpecialDatesResponse = {
  success: true
  special_dates: SpecialDateSummary[]
  /** Digits of the WhatsApp the notice links to. Coordination id: special_date_whatsapp_only_v1 */
  whatsapp_phone?: string
}

export type SpecialDateMenuPublic = {
  id: number
  menu_id?: number | null
  label: string
  price?: number | null
  is_custom: boolean
  custom_title?: string | null
  custom_image_url?: string | null
  adelanto_amount?: number | null
  // Coordination id: special_date_section_menus_v1 - special-type menus are
  // booked per image section (price, adelanto and principales per section).
  is_special_menu?: boolean
  sections?: SpecialDateMenuSectionPublic[]
  // Wizard-only: set on the per-section entries expanded from a special menu.
  section?: { special_date_menu_id: number; section_id: number; title: string; principales: PublicMenuSpecialPrincipal[] }
}

// Coordination id: special_date_section_menus_v1
export type SpecialDateMenuSectionPublic = {
  id: number
  title: string
  price: number | null
  adelanto_amount: number | null
  position: number
  // Coordination id: special_date_section_online_v1 - the backend already
  // drops disabled sections; false is filtered out defensively too.
  online_enabled?: boolean
  principales: PublicMenuSpecialPrincipal[]
}

export type SpecialDatePublic = {
  date: string
  title: string
  description?: string | null
  /**
   * Personalised warn notice from the backoffice, shown on step 2.
   * Coordination id: special_date_custom_notice_v1
   */
  custom_notice?: string | null
  /** The handler only returns active rows, but it does send the flag. */
  is_active?: boolean
  prereserva_enabled: boolean
  /** Coordination id: special_date_whatsapp_only_v1 */
  whatsapp_only?: boolean
  whatsapp_phone?: string
  /** Coordination id: special_menu_schedule_v1 */
  bookings_closed?: boolean
  max_per_table_enabled: boolean
  max_per_table?: number | null
  /** Coordination id: mobility_issues_v1 */
  mobility_enabled?: boolean
  /** Coordination id: guest_count_flags_v1 */
  ask_adults?: boolean
  ask_high_chairs?: boolean
  ask_baby_strollers?: boolean
  requires_adelanto: boolean
  adelanto_payment_methods: PaymentMethodKey[]
  adelanto_unified: boolean
  menus: SpecialDateMenuPublic[]
}

/**
 * GET /api/reservations/special-date?date=
 *
 * The handler writes the row FLAT at the top level (no `success`, no
 * `special_date` wrapper) — see reservation_special_dates_public.go. The
 * optional wrapper is kept so an older/wrapped payload still parses.
 *
 * Coordination id: special_booking_v1
 */
export type SpecialDateResponse = SpecialDatePublic & {
  success?: boolean
  special_date?: SpecialDatePublic | null
}

// Coordination id: special_booking_politics_v1
export type LegalPageSlug = 'aviso-legal' | 'booking-policies' | 'proteccion-datos' | 'special-booking-politics'

export type LegalPage = {
  slug: LegalPageSlug
  title: string
  contentJson: string
  contentHtml: string
  updatedAt: string
}

export type LegalPageResponse = {
  success: true
  slug: LegalPageSlug
  title: string
  contentHtml: string
  contentJson: string
  updatedAt: string
}
