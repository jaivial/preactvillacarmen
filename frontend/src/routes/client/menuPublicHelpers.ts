import type { Dish, MenuSectionCta, PublicMenu, PublicMenuSection } from '../../lib/types'

export function publicMenuH1(menu: PublicMenu, lang: 'es' | 'en'): string {
  return String((lang === 'en' ? menu.seo_h1_english : menu.seo_h1) || '').trim()
    || String((lang === 'en' ? menu.menu_title_english : menu.menu_title) || menu.menu_title).trim()
}

export type PublicMenuViewSection = {
  id: number
  kind: string
  // Coordination id: dessert_section_source_v1
  dessert_source?: string
  title: string
  title_english?: string
  display_title?: string
  display_title_english?: string
  subtitle?: string
  subtitle_english?: string
  tab_label?: string
  tab_label_english?: string
  annotations: string[]
  annotations_english?: string[]
  cta?: MenuSectionCta
  dishes: Dish[]
}

export function toDishList(section: PublicMenuSection): Dish[] {
  return (section.dishes || [])
    .map((item) => ({
      id: item.id,
      descripcion: String(item.title || '').trim(),
      description: String(item.description || '').trim(),
      description_enabled: item.description_enabled === true,
      alergenos: item.allergens || [],
      supplement_enabled: item.supplement_enabled === true,
      supplement_price: item.supplement_price ?? null,
      price: item.price ?? null,
      active: item.active !== false,
      foto_url: item.foto_url || item.image_url || null,
      image_url: item.image_url || item.foto_url || null,
      descripcion_english: String(item.title_english || '').trim() || null,
      description_english: String(item.description_english || '').trim() || null,
    }))
    .filter((dish) => Boolean(dish.descripcion) && dish.active !== false)
}

function normalizeSectionAnnotations(section: PublicMenuSection): string[] {
  return (section.annotations || [])
    .map((item) => String(item || '').trim())
    .filter(Boolean)
}

/**
 * True when the section's desserts are mirrored from the general desserts carta.
 * The payload already carries the resolved dish list, so this only drives copy
 * and analytics on the public site.
 * Coordination id: dessert_section_source_v1
 */
export function isGeneralDessertSection(section: Pick<PublicMenuSection, 'kind' | 'dessert_source'>): boolean {
  if (String(section.kind || '').toLowerCase().trim() !== 'postres') return false
  return String(section.dessert_source || '').toLowerCase().trim() === 'general'
}

export function isRiceSection(section: Pick<PublicMenuSection, 'kind' | 'title' | 'display_title'>): boolean {
  const kind = String(section.kind || '').toLowerCase().trim()
  if (kind === 'arroces') return true
  // After getMenuViewSections the section's `title` is already the public
  // display_title, but we fall back to `display_title` for callers that hand
  // in a raw PublicMenuSection (e.g. the home page card list).
  const title = String(section.display_title || section.title || '').toLowerCase().trim()
  return title.includes('arroz')
}

export function getMenuViewSections(menu: PublicMenu): PublicMenuViewSection[] {
  const rows = Array.isArray(menu.sections) ? menu.sections : []
  const out: PublicMenuViewSection[] = []

  for (const row of rows) {
    // Public consumers read `display_title` (the operator-controlled
    // public heading). The backend already falls back to `title` when
    // `display_title` is empty, but the front-end keeps the same belt-
    // and-braces guard so an unmigrated row never disappears silently.
    const title = String(row.display_title || row.title || '').trim()
    if (!title) continue
    const dishes = toDishList(row)
    if (dishes.length === 0) continue
    out.push({
      id: Number.isFinite(row.id) ? row.id : 0,
      kind: String(row.kind || '').toLowerCase().trim() || 'custom',
      // Coordination id: dessert_section_source_v1
      dessert_source: String(row.dessert_source || '').toLowerCase().trim() || undefined,
      title,
      title_english: String(row.display_title_english || row.title_english || '').trim() || undefined,
      display_title: String(row.display_title || '').trim() || undefined,
      display_title_english: String(row.display_title_english || '').trim() || undefined,
      subtitle: String(row.subtitle || '').trim() || undefined,
      subtitle_english: String(row.subtitle_english || '').trim() || undefined,
      tab_label: String(row.tab_label || '').trim() || undefined,
      tab_label_english: String(row.tab_label_english || '').trim() || undefined,
      annotations: normalizeSectionAnnotations(row),
      annotations_english: Array.isArray(row.annotations_english)
        ? row.annotations_english.map((item) => String(item || '').trim()).filter(Boolean)
        : undefined,
      cta: row.cta,
      dishes,
    })
  }

  return out
}

export function splitClosedConventionalSections(menu: PublicMenu): {
  starters: Dish[]
  starterAnnotations: string[]
  starterAnnotationsEnglish?: string[]
  startersSubtitle?: string
  startersSubtitleEnglish?: string
  startersTabLabel?: string
  startersTabLabelEnglish?: string
  mains: Dish[]
  mainsTitle: string
  mainsTitleEnglish?: string
  mainsSubtitle?: string
  mainsSubtitleEnglish?: string
  mainsTabLabel?: string
  mainsTabLabelEnglish?: string
  mainsAnnotations: string[]
  mainsAnnotationsEnglish?: string[]
  rice: Dish[]
  riceTitle: string
  riceTitleEnglish?: string
  riceSubtitle?: string
  riceSubtitleEnglish?: string
  riceTabLabel?: string
  riceTabLabelEnglish?: string
  riceAnnotations: string[]
  riceAnnotationsEnglish?: string[]
  others: PublicMenuViewSection[]
  // Coordination id: menu_section_cta_v1 - merged sections keep the first button.
  startersCta?: MenuSectionCta
  mainsCta?: MenuSectionCta
  riceCta?: MenuSectionCta
} {
  const sections = getMenuViewSections(menu)
  const starters: Dish[] = []
  const starterAnnotations: string[] = []
  const starterAnnotationsEnglish: string[] = []
  let startersSubtitle: string | undefined
  let startersSubtitleEnglish: string | undefined
  let startersTabLabel: string | undefined
  let startersTabLabelEnglish: string | undefined
  const mains: Dish[] = []
  const mainsAnnotations: string[] = []
  const mainsAnnotationsEnglish: string[] = []
  const rice: Dish[] = []
  let riceTitle = ''
  let riceTitleEnglish: string | undefined
  let riceSubtitle: string | undefined
  let riceSubtitleEnglish: string | undefined
  let riceTabLabel: string | undefined
  let riceTabLabelEnglish: string | undefined
  const riceAnnotations: string[] = []
  const riceAnnotationsEnglish: string[] = []
  const others: PublicMenuViewSection[] = []
  let startersCta: MenuSectionCta | undefined
  let mainsCta: MenuSectionCta | undefined
  let riceCta: MenuSectionCta | undefined
  let mainsTitle = menu.principales?.titulo_principales || 'Principales'
  let mainsTitleEnglish: string | undefined
  let mainsSubtitle: string | undefined
  let mainsSubtitleEnglish: string | undefined
  let mainsTabLabel: string | undefined
  let mainsTabLabelEnglish: string | undefined

  for (const section of sections) {
    if (section.kind === 'entrantes') {
      starters.push(...section.dishes)
      startersCta ||= section.cta
      starterAnnotations.push(...section.annotations)
      starterAnnotationsEnglish.push(...(section.annotations_english || []))
      // Keep the operator-provided subtitle if there is only one starters
      // section, otherwise the heading would compete with multiple leads.
      if (section.subtitle && !startersSubtitle) startersSubtitle = section.subtitle
      if (section.subtitle_english && !startersSubtitleEnglish) startersSubtitleEnglish = section.subtitle_english
      if (section.tab_label && !startersTabLabel) startersTabLabel = section.tab_label
      if (section.tab_label_english && !startersTabLabelEnglish) startersTabLabelEnglish = section.tab_label_english
      continue
    }

    if (isRiceSection(section)) {
      rice.push(...section.dishes)
      riceCta ||= section.cta
      if (section.title) riceTitle = section.title
      if (section.title_english) riceTitleEnglish = section.title_english
      if (section.subtitle) riceSubtitle = section.subtitle
      if (section.subtitle_english) riceSubtitleEnglish = section.subtitle_english
      if (section.tab_label) riceTabLabel = section.tab_label
      if (section.tab_label_english) riceTabLabelEnglish = section.tab_label_english
      riceAnnotations.push(...section.annotations)
      riceAnnotationsEnglish.push(...(section.annotations_english || []))
      continue
    }

    if (section.kind === 'principales') {
      mains.push(...section.dishes)
      mainsCta ||= section.cta
      mainsAnnotations.push(...section.annotations)
      mainsAnnotationsEnglish.push(...(section.annotations_english || []))
      if (section.title) mainsTitle = section.title
      if (section.title_english) mainsTitleEnglish = section.title_english
      if (section.subtitle) mainsSubtitle = section.subtitle
      if (section.subtitle_english) mainsSubtitleEnglish = section.subtitle_english
      if (section.tab_label) mainsTabLabel = section.tab_label
      if (section.tab_label_english) mainsTabLabelEnglish = section.tab_label_english
      continue
    }

    others.push(section)
  }

  return {
    startersCta,
    mainsCta,
    riceCta,
    starters,
    starterAnnotations,
    starterAnnotationsEnglish,
    startersSubtitle,
    startersSubtitleEnglish,
    startersTabLabel,
    startersTabLabelEnglish,
    mains,
    mainsTitle,
    mainsTitleEnglish,
    mainsSubtitle,
    mainsSubtitleEnglish,
    mainsTabLabel,
    mainsTabLabelEnglish,
    mainsAnnotations,
    mainsAnnotationsEnglish,
    rice,
    riceTitle,
    riceTitleEnglish,
    riceSubtitle,
    riceSubtitleEnglish,
    riceTabLabel,
    riceTabLabelEnglish,
    riceAnnotations,
    riceAnnotationsEnglish,
    others,
  }
}

export function formatMenuPrice(priceRaw: string): string {
  const parsed = Number(String(priceRaw || '').replace(',', '.').trim())
  if (!Number.isFinite(parsed)) return String(priceRaw || '').trim()
  return parsed % 1 === 0 ? String(parsed.toFixed(0)) : parsed.toFixed(2)
}

// Non-breaking space: the amount and its sign never split across lines.
export function euros(price: string | number, lang: 'es' | 'en'): string {
  const value = formatMenuPrice(String(price))
  return lang === 'es' ? `${value.replace('.', ',')}\u00a0€` : `€${value}`
}
