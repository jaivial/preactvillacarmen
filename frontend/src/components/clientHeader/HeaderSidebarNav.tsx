import { useCallback, useMemo } from 'preact/hooks'
import type { RefObject } from 'preact'
import { CalendarDays, Globe } from 'lucide-react'
import { Link } from 'wouter-preact'
import { useI18n } from '../../lib/i18n'
import { equivalentLanguagePath } from '../../lib/routes'
import { prefetchRoute } from '../../lib/prefetch'
import { RESTAURANT } from '../../lib/restaurant'
import { SidebarEyebrow, SidebarMenu } from '../../ui/nav/SidebarMenu/SidebarMenu'
import { SidebarNavItem } from '../../ui/nav/SidebarNavItem/SidebarNavItem'

export type NavItem = {
  href: string
  labelKey?: string
  label?: string
  // Coordination id: special_menu_completo_v1 - diagonal "COMPLETO" ribbon on
  // the burger item of a full special menu.
  completo?: boolean
}

export const SIDEBAR_ID = 'site-sidebar'
const MENUS_PANEL_ID = 'site-sidebar-menus'
const FOOD_HREFS = new Set(['/arroces-y-paellas'])
const VISIT_ORDER = ['/reservas', '/tarjetas-regalo', '/eventos', '/contacto']

type Props = {
  open: boolean
  onClose: () => void
  location: string
  items: NavItem[]
  menuItems: NavItem[]
  independentItems: NavItem[]
  menusOpen: boolean
  onToggleMenus: () => void
  isMenuSectionActive: boolean
  returnFocusRef: RefObject<HTMLElement>
}

const isActiveHref = (location: string, href: string) => {
  const path = href.split('#')[0]
  return path === '/' ? location === '/' : location.startsWith(path)
}

/**
 * Menú lateral público (Figma 51:2 · DESPUÉS): Inicio · La carta (Menús + secciones) ·
 * Visítanos · idioma + redes · CTA Reservar fijo.
 * Coordination id: public_sidebar_menu_v1
 */
export function HeaderSidebarNav(props: Props) {
  const { lang, t } = useI18n()
  const { location, items, onClose } = props

  // Figma 51:2: in the sidebar the gift link reads «Tarjetas regalo» (header keeps «Regalos»).
  const label = useCallback(
    (item: NavItem) => item.label || t(item.labelKey === 'nav.giftCards' ? 'nav.giftCardsLong' : item.labelKey || ''),
    [t]
  )
  const completoBadge = useCallback(
    (item: NavItem, scope: string) =>
      item.completo ? (
        <span class="vc-ribbon-completo vc-ribbon-completo--nav" data-testid={`sidebar-${scope}-completo-${item.href}`}>
          COMPLETO
        </span>
      ) : null,
    []
  )

  const groups = useMemo(() => {
    const home = items.find((item) => item.href === '/')
    const food = items.filter((item) => FOOD_HREFS.has(item.href))
    const visit = VISIT_ORDER.map((href) => items.find((item) => item.href === href)).filter(Boolean) as NavItem[]
    const rest = items.filter((item) => item.href !== '/' && !FOOD_HREFS.has(item.href) && !VISIT_ORDER.includes(item.href))
    return { home, food, visit: [...visit, ...rest] }
  }, [items])

  const langLinks = useMemo(
    () => (['es', 'en'] as const).map((code) => ({ code, href: equivalentLanguagePath(location, code) })),
    [location]
  )

  const whatsappHref = `https://wa.me/${RESTAURANT.phone.replace('+', '')}`

  const renderLink = useCallback(
    (item: NavItem, scope: string, level: 'top' | 'sub' = 'top') => (
      <li key={item.href} data-testid={`sidebar-${scope}-item-${item.href}`}>
        <SidebarNavItem
          href={item.href}
          level={level}
          label={label(item)}
          active={isActiveHref(location, item.href)}
          badge={completoBadge(item, scope)}
          testId={`sidebar-${scope}-link-${item.href}`}
          onNavigate={onClose}
          onPrefetch={() => prefetchRoute(item.href)}
        />
      </li>
    ),
    [label, location, completoBadge, onClose]
  )

  const brand = (
    <Link href="/" className="vcSidebar__brand" data-testid="sidebar-brand-link" onClick={onClose}>
      <span class="vcSidebar__brandTop" data-testid="sidebar-brand-top">Alquería</span>
      <span class="vcSidebar__brandBottom" data-testid="sidebar-brand-bottom">Villa Carmen</span>
    </Link>
  )

  const footer = (
    <Link href="/reservas" className="vcSidebar__cta" data-testid="sidebar-cta-reserve" onClick={onClose} onMouseEnter={() => prefetchRoute('/reservas')}>
      <CalendarDays size={18} aria-hidden="true" data-testid="sidebar-cta-reserve-icon" />
      <span data-testid="sidebar-cta-reserve-label">{t('nav.bookTable')}</span>
    </Link>
  )

  return (
    <SidebarMenu
      id={SIDEBAR_ID}
      open={props.open}
      onClose={onClose}
      title={t('nav.menuTitle')}
      closeLabel={t('nav.closeMenu')}
      brand={brand}
      footer={footer}
      returnFocusRef={props.returnFocusRef}
    >
      <nav aria-label={t('nav.menuTitle')} data-testid="sidebar-nav">
        <ul class="vcSidebar__list" data-testid="sidebar-list-home">
          {groups.home ? renderLink(groups.home, 'home') : null}
        </ul>

        <SidebarEyebrow testId="sidebar-eyebrow-food">{t('nav.groupFood')}</SidebarEyebrow>
        <ul class="vcSidebar__list" data-testid="sidebar-list-food">
          <li data-testid="sidebar-menus-accordion">
            <SidebarNavItem
              label={t('nav.menusSection')}
              expanded={props.menusOpen}
              active={props.isMenuSectionActive}
              controls={MENUS_PANEL_ID}
              onToggle={props.onToggleMenus}
              testId="sidebar-menus-toggle"
            />
            <ul id={MENUS_PANEL_ID} class="vcSidebar__list" hidden={!props.menusOpen} aria-label={t('nav.menusSection')} data-testid="sidebar-menus-panel">
              {props.menuItems.map((item) => renderLink(item, 'menu-sub', 'sub'))}
            </ul>
          </li>
          {props.independentItems.map((item) => renderLink(item, 'independent'))}
          {groups.food.map((item) => renderLink(item, 'food'))}
        </ul>

        <SidebarEyebrow testId="sidebar-eyebrow-visit">{t('nav.groupVisit')}</SidebarEyebrow>
        <ul class="vcSidebar__list" data-testid="sidebar-list-visit">
          {groups.visit.map((item) => renderLink(item, 'visit'))}
        </ul>
      </nav>

      <div class="vcSidebar__utils" data-testid="sidebar-utils">
        <div class="vcSidebar__langRow" data-testid="sidebar-lang-row">
          <span class="vcSidebar__langLabel" data-testid="sidebar-lang-label">
            <Globe size={16} aria-hidden="true" data-testid="sidebar-lang-icon" />
            {t('nav.lang')}
          </span>
          <div class="vcSidebar__seg" aria-label={t('nav.lang')} data-testid="sidebar-lang-switch">
            {langLinks.map((entry) => (
              <a
                key={entry.code}
                href={entry.href}
                hreflang={entry.code}
                class="vcSidebar__segOpt"
                aria-current={lang === entry.code ? 'true' : undefined}
                data-testid={`client-header-language-${entry.code}`}
                onClick={onClose}
              >
                {entry.code.toUpperCase()}
              </a>
            ))}
          </div>
        </div>
        <div class="vcSidebar__chips" data-testid="sidebar-social">
          <a class="vcSidebar__chip" href={whatsappHref} target="_blank" rel="noreferrer" data-testid="sidebar-social-whatsapp">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true" data-testid="sidebar-social-whatsapp-icon">
              <path data-testid="sidebar-social-whatsapp-path" d="M12.04 2a9.84 9.84 0 0 0-8.51 14.78L2 22l5.37-1.41A9.96 9.96 0 1 0 12.04 2Zm4.47 12.02c-.24-.12-1.45-.71-1.67-.8-.22-.08-.39-.12-.55.13-.16.24-.63.79-.77.95-.14.16-.28.18-.53.06-.24-.12-1.03-.38-1.97-1.22a7.4 7.4 0 0 1-1.36-1.69c-.14-.24-.02-.37.1-.49l.37-.43c.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.43-.06-.12-.55-1.32-.75-1.8-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.3-.22.24-.85.83-.85 2.03s.87 2.36 1 2.52c.12.16 1.72 2.63 4.17 3.69 1.45.63 2.03.68 2.94.6.47-.07 1.45-.59 1.65-1.17.2-.57.2-1.07.14-1.17-.06-.1-.22-.16-.46-.28Z" />
            </svg>
            <span data-testid="sidebar-social-whatsapp-label">WhatsApp</span>
          </a>
          <a class="vcSidebar__chip" href={RESTAURANT.instagram} target="_blank" rel="noreferrer" data-testid="sidebar-social-instagram">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-testid="sidebar-social-instagram-icon">
              <rect x="3" y="3" width="18" height="18" rx="5" data-testid="sidebar-social-instagram-frame" />
              <circle cx="12" cy="12" r="4" data-testid="sidebar-social-instagram-lens" />
              <circle cx="17.5" cy="6.5" r="0.5" data-testid="sidebar-social-instagram-dot" />
            </svg>
            <span data-testid="sidebar-social-instagram-label">Instagram</span>
          </a>
        </div>
      </div>
    </SidebarMenu>
  )
}
