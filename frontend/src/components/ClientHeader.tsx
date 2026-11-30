import { Link, useLocation } from 'wouter-preact'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { createPortal } from 'preact/compat'
import { useSetAtom } from 'jotai'
import { useI18n } from '../lib/i18n'
import { cdnUrl } from '../lib/cdn'
import { bebidasPageActiveAtom, cafePageActiveAtom, postresPageActiveAtom, vinosPageActiveAtom, foodShowPricesAtom } from '../lib/config'
import { MenuPickWidget } from './MenuPickWidget'
import { buildPublicMenuHref, isGroupMenuType, isNonGroupMenuType } from '../lib/publicMenus'
import {
  normalizeMenuType,
  MENU_TYPE_A_LA_CARTE,
  MENU_TYPE_CLOSED_CONVENTIONAL,
  MENU_TYPE_SPECIAL,
} from '../lib/menuTypeCodes'
import { fetchMenuSidebar } from '../lib/menuApi'
import { prerenderData } from '../lib/prerenderData'
import { equivalentLanguagePath } from '../lib/routes'
import { prefetchRoute } from '../lib/prefetch'
import type { PublicVisibleSection, SidebarMenu } from '../lib/types'
import type { MenuSidebarData } from '../lib/menuApi'
import { fetchCatalog } from '../lib/giftCards/api'

type NavItem = {
  href: string
  labelKey?: string
  label?: string
  // Coordination id: special_menu_completo_v1 - diagonal "COMPLETO" ribbon on
  // the burger item of a full special menu.
  completo?: boolean
}

/**
 * Food-type pages whose public navigation entry is driven by the backoffice
 * "Configuracion" tab: an active toggle plus a web placement that decides
 * whether the entry sits inside the menus accordion or stands on its own.
 * Coordination id: foodtype_page_visibility_v1
 */
type FoodPageKind = 'cafes' | 'vinos' | 'bebidas' | 'postres'

type FoodPageVisibility = { active: boolean; placement: string }

const FOOD_PAGE_NAV: { kind: FoodPageKind; href: string; labelKey: string }[] = [
  { kind: 'vinos', href: '/vinos', labelKey: 'nav.wines' },
  { kind: 'cafes', href: '/cafes', labelKey: 'nav.coffees' },
  { kind: 'bebidas', href: '/bebidas', labelKey: 'nav.beverages' },
  { kind: 'postres', href: '/postres', labelKey: 'nav.desserts' },
]

const MOBILE_EDITORIAL_HREFS = new Set(['/', '/eventos', '/arroces-y-paellas', '/bodas', '/comuniones', '/bautizos', '/eventos-empresa', '/guia-arroces-valencianos', '/checklist-celebraciones'])

const DEFAULT_FOOD_PAGES: Record<FoodPageKind, FoodPageVisibility> = {
  vinos: { active: true, placement: 'inside_menus' },
  cafes: { active: true, placement: 'inside_menus' },
  bebidas: { active: true, placement: 'inside_menus' },
  postres: { active: true, placement: 'inside_menus' },
}

export function ClientHeader() {
  const [location] = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menusOpen, setMenusOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const { lang, t } = useI18n()
  const [sidebarMenus, setSidebarMenus] = useState<SidebarMenu[] | null>(() => prerenderData().sidebar?.menus || null)
  // Coordination id: menu_section_public_placement_v1
  const [visibleSections, setVisibleSections] = useState<PublicVisibleSection[]>(() => prerenderData().sidebar?.visible_sections || [])
  // One visibility record per food-type page that owns a public nav entry.
  // Coordination id: foodtype_page_visibility_v1
  const [foodPages, setFoodPages] = useState<Record<FoodPageKind, FoodPageVisibility>>(() => {
    const sidebar = prerenderData().sidebar
    if (!sidebar) return DEFAULT_FOOD_PAGES
    return {
      vinos: { active: sidebar.vinos_page_active, placement: sidebar.vinos_web_placement },
      cafes: { active: sidebar.cafe_page_active, placement: sidebar.cafes_web_placement },
      bebidas: { active: sidebar.bebidas_page_active, placement: sidebar.bebidas_web_placement },
      postres: { active: sidebar.postres_page_active, placement: sidebar.postres_web_placement },
    }
  })
  const setBebidasActive = useSetAtom(bebidasPageActiveAtom)
  const setCafeActive = useSetAtom(cafePageActiveAtom)
  const setFoodShowPrices = useSetAtom(foodShowPricesAtom)
  const setVinosActive = useSetAtom(vinosPageActiveAtom)
  const setPostresActive = useSetAtom(postresPageActiveAtom)
  const [giftCardsReady, setGiftCardsReady] = useState(false)

  const isHome = location === '/'
  const isEventosPage = location === '/eventos'
  const allowTransparentHeader = isHome || isEventosPage
  const solidHeader = !allowTransparentHeader || scrolled
  const showMenuPick = location.startsWith('/menudeldia') || location.startsWith('/menufindesemana') || location.startsWith('/menu/')
  const showHeaderActions = !isEventosPage
  const logoSrc = cdnUrl('images/icons/logoblancopng.PNG')
  const logoClass = solidHeader ? 'brand-logo brand-logo--inverted' : 'brand-logo'

  useEffect(() => {
    if (!mobileOpen) setMenusOpen(false)
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) {
      const nav = navRef.current
      const active = document.activeElement
      if (nav && active && nav.contains(active)) {
        menuButtonRef.current?.focus({ preventScroll: true })
      }
    }
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  useEffect(() => {
    setMobileOpen(false)
  }, [location])

  // Enlace «Regalos» solo si el restaurante tiene Stripe activo (contrato: stripeReady) y ≥1 tarjeta publicada.
  useEffect(() => {
    let cancelled = false
    fetchCatalog()
      .then((res) => {
        if (!cancelled) setGiftCardsReady(Boolean(res.stripeReady && res.products.length > 0))
      })
      .catch(() => {
        if (!cancelled) setGiftCardsReady(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Fetch sidebar menus on mount (lightweight payload).
  useEffect(() => {
    let cancelled = false
    fetchMenuSidebar()
      .then((data: MenuSidebarData) => {
        if (cancelled) return
        setSidebarMenus(data.menus)
        setVisibleSections(data.visible_sections)
        console.log('[checkpoint] public_nav_sections_loaded', `count=${data.visible_sections.length}`)
        const pages: Record<FoodPageKind, FoodPageVisibility> = {
          vinos: { active: data.vinos_page_active, placement: data.vinos_web_placement },
          cafes: { active: data.cafe_page_active, placement: data.cafes_web_placement },
          bebidas: { active: data.bebidas_page_active, placement: data.bebidas_web_placement },
          postres: { active: data.postres_page_active, placement: data.postres_web_placement },
        }
        setFoodPages(pages)
        setCafeActive(data.cafe_page_active)
        setFoodShowPrices({ cafes: data.cafes_show_prices, bebidas: data.bebidas_show_prices, vinos: data.vinos_show_prices })
        setBebidasActive(data.bebidas_page_active)
        setVinosActive(pages.vinos.active)
        setPostresActive(pages.postres.active)
        console.log('[checkpoint] public_nav_foodtype_placement',
          FOOD_PAGE_NAV.map((entry) =>
            `${entry.kind}=${pages[entry.kind].active}:${pages[entry.kind].placement}`).join(' '))
      })
      .catch(() => {
        if (cancelled) return
        setSidebarMenus(null)
        setVisibleSections([])
        setFoodPages(DEFAULT_FOOD_PAGES)
        setCafeActive(true)
        setBebidasActive(true)
        setVinosActive(true)
        setPostresActive(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const cls = 'vc-overflow-hidden'
    document.body.classList.toggle(cls, mobileOpen)
    return () => document.body.classList.remove(cls)
  }, [mobileOpen])

  useEffect(() => {
    let raf = 0
    const eventsHeroUnlockThreshold = () => {
      const hero = document.querySelector<HTMLElement>('.evrHero')
      if (!hero) return window.innerHeight * 0.9
      const top = hero.getBoundingClientRect().top + window.scrollY
      return top + hero.offsetHeight * 0.9
    }

    const onScroll = () => {
      if (raf) return
      raf = window.requestAnimationFrame(() => {
        raf = 0
        if (isEventosPage) {
          const unlocked = window.scrollY >= eventsHeroUnlockThreshold()
          setScrolled(unlocked)
          if (!unlocked) setMobileOpen(false)
          return
        }
        setScrolled(window.scrollY > 12)
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    window.addEventListener('load', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('load', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [isEventosPage])

  const eventosHeaderUnlocked = !isEventosPage || scrolled

  const items = useMemo<NavItem[]>(() => {
    // Food-type pages are not listed here: each one is placed by its own
    // web placement, either inside the menus accordion or as a standalone item.
    return [
      { href: '/', labelKey: 'nav.home' },
      { href: '/eventos', labelKey: 'nav.weddingsEvents' },
      { href: '/arroces-y-paellas', labelKey: 'home.discovery.rice' },
      { href: '/reservas', labelKey: 'nav.reservations' },
      // /regala ocultado del menú (nav.gift) — página sigue accesible por URL.
      ...(giftCardsReady ? [{ href: '/tarjetas-regalo', labelKey: 'nav.giftCards' }] : []),
      { href: '/contacto', labelKey: 'nav.contact' },
    ]
  }, [giftCardsReady])

  // Food-type pages reach the nav through their own visibility settings below,
  // so menu sections of the same kind are dropped here to avoid duplicates.
  // Coordination id: foodtype_page_visibility_v1
  const navSections = useMemo(
    () => visibleSections.filter((section) => !FOOD_PAGE_NAV.some((entry) => entry.kind === section.kind)),
    [visibleSections]
  )

  // Active food-type pages, split by where their settings say they belong.
  // Coordination id: foodtype_page_visibility_v1
  const foodPageNav = useMemo(() => {
    const inside: NavItem[] = []
    const independent: NavItem[] = []
    for (const entry of FOOD_PAGE_NAV) {
      const page = foodPages[entry.kind]
      if (!page?.active) continue
      const item: NavItem = { href: entry.href, labelKey: entry.labelKey }
      if (page.placement === 'independent_section') independent.push(item)
      else inside.push(item)
    }
    return { inside, independent }
  }, [foodPages])

  const dynamicMenuItems = useMemo<NavItem[] | null>(() => {
    if (sidebarMenus == null) return null

    // Coordination id: menu_type_numeric_codes_v1
    // Nav order unchanged from the string era:
    // closed conventional -> a la carta -> special.
    const typeOrder: Record<number, number> = {
      [MENU_TYPE_CLOSED_CONVENTIONAL]: 1,
      [MENU_TYPE_A_LA_CARTE]: 2,
      [MENU_TYPE_SPECIAL]: 3,
    }

    // Coordination id: special_menu_visibility_v1
    // Menus whose placement says "independent_section" live in the
    // standalone list (independentSectionItems below), so we drop them here
    // to avoid duplicates. Every other active, non-group menu stays inside
    // the menus accordion.
    const nonGroupMenus = sidebarMenus
      .filter((menu) => menu.active && isNonGroupMenuType(menu.menu_type))
      .filter((menu) => menu.web_placement !== 'independent_section')
      .sort((left, right) => {
        const leftOrder = typeOrder[normalizeMenuType(left.menu_type)] || 99
        const rightOrder = typeOrder[normalizeMenuType(right.menu_type)] || 99
        if (leftOrder !== rightOrder) return leftOrder - rightOrder
        const leftName = String(left.menu_title || '').toLowerCase()
        const rightName = String(right.menu_title || '').toLowerCase()
        return leftName.localeCompare(rightName)
      })

    const menuLinks = nonGroupMenus.map((menu) => ({
      href: buildPublicMenuHref(menu),
      label: menu.menu_title,
      completo: menu.completo === true,
    }))

    const hasGroupMenus = sidebarMenus.some((menu) => menu.active && isGroupMenuType(menu.menu_type))

    const groupLink = hasGroupMenus ? [{ href: '/menusdegrupos', labelKey: 'nav.groupMenus' }] : []

    const insideMenusSections = navSections
      .filter((section) => section.web_placement !== 'independent_section')
      .map((section) => ({ href: section.href, label: section.title }))

    return [
      ...menuLinks,
      ...groupLink,
      ...insideMenusSections,
      ...foodPageNav.inside,
    ]
  }, [sidebarMenus, navSections, foodPageNav])

  // Coordination id: special_menu_visibility_v1 + menu_section_public_placement_v1
  // Sections and menus flagged as standalone render outside the menus accordion.
  const independentSectionItems = useMemo<NavItem[]>(
    () => {
      const standaloneMenus: NavItem[] = sidebarMenus
        ? sidebarMenus
            .filter((menu) => menu.active && isNonGroupMenuType(menu.menu_type) && menu.web_placement === 'independent_section')
            .map((menu) => ({ href: buildPublicMenuHref(menu), label: menu.menu_title, completo: menu.completo === true }))
        : []
      const sections: NavItem[] = navSections
        .filter((section) => section.web_placement === 'independent_section')
        .map((section) => ({ href: section.href, label: section.title }))
      return [...standaloneMenus, ...sections, ...foodPageNav.independent]
    },
    [sidebarMenus, navSections, foodPageNav]
  )

  const menuItems = useMemo<NavItem[]>(
    () => [
      { href: '/menufindesemana', labelKey: 'nav.weekendMenu', visibilityKey: 'menufindesemana' },
      { href: '/menudeldia', labelKey: 'nav.dailyMenu', visibilityKey: 'menudeldia' },
    ],
    []
  )

  const effectiveMenuItems = dynamicMenuItems || menuItems

  const isMenuSectionActive = effectiveMenuItems.some((item) => location.startsWith(item.href.split('#')[0]))

  useEffect(() => {
    if (mobileOpen) setMenusOpen(isMenuSectionActive)
  }, [isMenuSectionActive, mobileOpen])

  const mobileNav = (
    <nav
      ref={navRef}
      class={mobileOpen ? 'navMenuBurger open' : 'navMenuBurger'}
      inert={!mobileOpen}
    >
      <div class="navMenuBurger__backdrop" onClick={() => setMobileOpen(false)} />
      <div class="container navMenuBurger__panel" onClick={(e) => e.stopPropagation()}>
        <ul class="navMenuBurger__links" aria-label="Principal">
          {items.map((item) => {
            if (!MOBILE_EDITORIAL_HREFS.has(item.href)) return null
            const isActive = item.href === '/' ? location === '/' : location.startsWith(item.href)
            return (
              <li>
                <Link
                  href={item.href}
                  className={isActive ? 'navBurgerLink active' : 'navBurgerLink'}
                  onClick={() => setMobileOpen(false)}
                  onMouseEnter={() => prefetchRoute(item.href)}
                  onFocus={() => prefetchRoute(item.href)}
                >
                  {item.label || t(item.labelKey || '')}
                </Link>
              </li>
            )
          })}

          <li class="navBurgerAccordion">
            <button
              type="button"
              class={isMenuSectionActive ? 'navBurgerLink navBurgerAccordionBtn active' : 'navBurgerLink navBurgerAccordionBtn'}
              aria-expanded={menusOpen}
              aria-controls="nav-burger-menus"
              onClick={() => setMenusOpen((v) => !v)}
            >
              <span>{t('nav.menusSection')}</span>
              <span class={menusOpen ? 'navBurgerChevron open' : 'navBurgerChevron'} aria-hidden="true" />
            </button>

            <div
              id="nav-burger-menus"
              class="navBurgerAccordionPanel"
              hidden={!menusOpen}
              role="group"
              aria-label={t('nav.menusSection')}
            >
              <ul class="navBurgerSubLinks" aria-label={t('nav.menusSection')}>
                {effectiveMenuItems.map((item) => {
                  const isActive = location.startsWith(item.href.split('#')[0])
                  const label = item.label || t(item.labelKey || '')
                  return (
                    <li key={item.href} data-testid={`client-header-menu-sublink-item-${item.href}`}>
                      <Link
                        href={item.href}
                        className={isActive ? 'navBurgerLink navBurgerSubLink active' : 'navBurgerLink navBurgerSubLink'}
                        onClick={() => setMobileOpen(false)}
                      >
                        {label}
                        {/* Coordination id: special_menu_completo_v1 - badge
                            inline, right after the link text. */}
                        {item.completo ? (
                          <span class="vc-ribbon-completo vc-ribbon-completo--nav" data-testid={`client-header-menu-sublink-completo-ribbon-${item.href}`}>
                            COMPLETO
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </li>

          {independentSectionItems.map((item) => {
            const isActive = location.startsWith(item.href.split('#')[0])
            return (
              <li key={item.href} data-testid={`client-header-independent-section-item-${item.href}`}>
                <Link
                  href={item.href}
                  className={isActive ? 'navBurgerLink active' : 'navBurgerLink'}
                  onClick={() => setMobileOpen(false)}
                  data-testid={`client-header-independent-section-link-${item.href}`}
                  data-coordination-id="foodtype-page-visibility-v1"
                >
                  {item.label || t(item.labelKey || '')}
                  {/* Coordination id: special_menu_completo_v1 - badge inline,
                      right after the link text. */}
                  {item.completo ? (
                    <span class="vc-ribbon-completo vc-ribbon-completo--nav" data-testid={`client-header-independent-section-completo-ribbon-${item.href}`}>
                      COMPLETO
                    </span>
                  ) : null}
                </Link>
              </li>
            )
          })}

          {items.map((item) => {
            if (MOBILE_EDITORIAL_HREFS.has(item.href)) return null
            const isActive = location.startsWith(item.href)
            return (
              <li>
                <Link
                  href={item.href}
                  className={isActive ? 'navBurgerLink active' : 'navBurgerLink'}
                  onClick={() => setMobileOpen(false)}
                  onMouseEnter={() => prefetchRoute(item.href)}
                  onFocus={() => prefetchRoute(item.href)}
                >
                  {item.label || t(item.labelKey || '')}
                </Link>
              </li>
            )
          })}

        </ul>

        <div class="navMenuBurger__bottom">
          <span class="navMenuBurger__langLabel">{t('nav.lang')}</span>
          <div class="navMenuBurger__lang">
            <a href={equivalentLanguagePath(location, 'es')} class={lang === 'es' ? 'langBtn active' : 'langBtn'} data-testid="client-header-language-es" onClick={() => setMobileOpen(false)}>ES</a>
            <span class="langSep"/>
            <a href={equivalentLanguagePath(location, 'en')} class={lang === 'en' ? 'langBtn active' : 'langBtn'} data-testid="client-header-language-en" onClick={() => setMobileOpen(false)}>EN</a>
          </div>
        </div>
      </div>
    </nav>
  )

  return (
    <>
      <header class="header" data-solid={solidHeader ? '1' : '0'}>
        <div class="container header-bar">
          <button
            type="button"
            ref={menuButtonRef}
            class={[
              mobileOpen ? 'header__menuBurger open' : 'header__menuBurger',
              !eventosHeaderUnlocked ? 'header__menuBurger--hidden' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label="Menu"
            aria-expanded={mobileOpen}
            disabled={!eventosHeaderUnlocked}
            tabIndex={eventosHeaderUnlocked ? 0 : -1}
            onClick={() => {
              if (!eventosHeaderUnlocked) return
              setMobileOpen((v) => !v)
            }}
          >
            <i />
            <i />
            <i />
          </button>

          <div class="header__logo">
            <Link href="/" className="brand" aria-label={t('home.hero.title')}>
              <img
                class={logoClass}
                src={logoSrc}
                alt={t('home.hero.title')}
                width="185"
                height="85"
                decoding="async"
                loading="eager"
              />
            </Link>
          </div>

          <div class="header__tools">
            {showHeaderActions ? (
              <div class="header__callAction">
                <a href={isHome ? '#menus' : lang === 'en' ? '/en#menus' : '/#menus'} class="link link--center">
                  {t('nav.menus')}
                </a>
                {giftCardsReady ? (
                  <Link href="/tarjetas-regalo" className="link link--center" data-ui="header-gift-cards-link">
                    {t('nav.giftCards')}
                  </Link>
                ) : null}
                <Link href="/reservas" className="link link--center reservaBttn" onMouseEnter={() => prefetchRoute('/reservas')}>
                  {t('nav.reserve')}
                </Link>
              </div>
            ) : null}
            {showMenuPick ? <MenuPickWidget /> : null}
          </div>
        </div>
      </header>

      {typeof document === 'undefined' ? mobileNav : createPortal(mobileNav, document.body)}
    </>
  )
}
