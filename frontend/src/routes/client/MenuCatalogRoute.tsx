import { useEffect, useMemo, useState } from 'preact/hooks'
import { Link, useLocation } from 'wouter-preact'
import { useI18n } from '../../lib/i18n'
import { fetchMenuByID, fetchMenuBySlug } from '../../lib/menuApi'
import { initialMenu, initialMenuBySlug, setPrerenderData, prerenderData } from '../../lib/prerenderData'
import { menuPath, menuSEOInline } from '../../lib/routes'
import { MenuTemplateFor } from './menuTemplateFor'
import { MenuSanValentin } from './MenuSanValentin'
import { MenuUnavailable } from './MenuUnavailable'
import { MenuSEOContent } from '../../components/MenuSEOContent'
import { VALENTINE_PATH } from '../../lib/valentineContent'
import { isGroupMenuTypeCode } from '../../lib/menuTypeCodes'
import { useGroupMenus } from '../../lib/useGroupMenus'
import type { PublicMenu } from '../../lib/types'

type MenuCatalogRouteProps = {
  params: {
    menuId?: string
    menuSlug?: string
  }
}

function checkpoint(name: string, detail?: Record<string, unknown>) {
  if (!import.meta.env.DEV) return
  if (detail) {
    console.log(`[checkpoint] ${name}`, JSON.stringify(detail))
  } else {
    console.log(`[checkpoint] ${name}`)
  }
}

// Coordination id: home_local_links_v1 - every menu page links the two local
// landing pages with descriptive anchors (seo-fase-2-revision p.4).
function MenuLocalLinks({ menu }: { menu: PublicMenu }) {
  const { lang } = useI18n()
  const es = lang === 'es'
  return (
    <nav class="container menuLocalLinks" aria-label={es ? 'Más sobre Villa Carmen' : 'More about Villa Carmen'} data-testid="menu-local-links">
      <p class="menuLocalLinksText" data-testid="menu-local-links-text">
        {es ? 'Villa Carmen es una ' : 'Villa Carmen is a '}
        <Link href="/arroces-y-paellas" data-testid="menu-local-rice-link">{es ? 'arrocería en Catarroja' : 'rice restaurant in Catarroja'}</Link>
        {es ? ' y un ' : ' and a '}
        <Link href="/restaurante-albufera-catarroja" data-testid="menu-local-albufera-link">{es ? 'restaurante cerca de la Albufera' : 'restaurant near l’Albufera'}</Link>
        {es ? ' y del puerto de Catarroja.' : ' and Catarroja port.'}
        {/* Coordination id: valentine_page_v1 */}
        {menuPath(menu) === VALENTINE_PATH ? null : <>
          {es ? ' Consulta también la página del ' : ' See also our '}
          <Link href={VALENTINE_PATH} data-testid="menu-local-valentine-link">{es ? 'menú de San Valentín' : 'Valentine’s Day menu'}</Link>{es ? '.' : ' page.'}
        </>}
      </p>
      {/* Coordination id: group_menu_reference_v1 */}
      {isGroupMenuTypeCode(menu.menu_type) ? <p class="menuLocalLinksText" data-testid="menu-group-celebrations-text">
        {es ? 'Este menú de grupo también sirve de referencia para ' : 'This group menu is also a reference for '}
        <Link href="/comuniones" data-testid="menu-group-communion-link">{es ? 'comidas de comunión' : 'communion lunches'}</Link>
        {es ? ' y ' : ' and '}
        <Link href="/bautizos" data-testid="menu-group-christening-link">{es ? 'comidas de bautizo' : 'christening lunches'}</Link>.
      </p> : null}
    </nav>
  )
}

export function MenuCatalogRoute(props: MenuCatalogRouteProps) {
  return <MenuCatalogPage key={props.params.menuId} {...props} />
}

function MenuCatalogPage(props: MenuCatalogRouteProps) {
  const { t } = useI18n()
  const [, navigate] = useLocation()
  const { menuId, menuKey } = useMemo(() => {
    const routeKey = props.params.menuId || ''
    const parsed = Number(routeKey)
    return {
      menuId: /^\d+$/.test(routeKey) && Number.isSafeInteger(parsed) ? parsed : 0,
      menuKey: routeKey,
    }
  }, [props.params.menuId])
  const [loadedMenu, setMenu] = useState<PublicMenu | null | undefined>(() => (
    menuId > 0 ? initialMenu(menuId) : initialMenuBySlug(menuKey)
  ))
  const group = !!loadedMenu && isGroupMenuTypeCode(loadedMenu.menu_type)
  useGroupMenus(group)
  const liveDetails = prerenderData().groupMenuDetails
  const menu = group && liveDetails ? liveDetails[loadedMenu.id] ?? null : loadedMenu

  useEffect(() => {
    if (!menuKey || (menuId === 0 && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(menuKey))) {
      setMenu(null)
      return
    }
    let cancelled = false
    checkpoint('menu_catalog_fetch_started', { menu_key: menuKey })
    const request = menuId > 0 ? fetchMenuByID(menuId) : fetchMenuBySlug(menuKey)
    request
      .then((m) => {
        if (cancelled) return
        checkpoint('menu_catalog_menu_received', { menu_key: menuKey, menu_type: m.menu_type })
        setMenu(m)
        const data = prerenderData()
        const groupDetails = isGroupMenuTypeCode(m.menu_type) ? data.groupMenuDetails : undefined
        // A one-off detail response can arrive after a newer catalog snapshot.
        if (!groupDetails) {
          setPrerenderData({ ...data, menus: { ...data.menus, [m.id]: m } })
          window.dispatchEvent(new Event('villacarmen:menus-updated'))
        }
        const current = groupDetails ? groupDetails[m.id] : m
        if (!current) return
        // Legacy numeric/wrong-slug URLs stay valid, but are replaced in the
        // browser as well as in the static-host redirect manifest.
        if (menuPath(current) !== `/menu/${menuKey}${props.params.menuSlug ? `/${props.params.menuSlug}` : ''}`) {
          navigate(menuPath(current), { replace: true })
        }
      })
      .catch((err) => {
        checkpoint('menu_catalog_fetch_failed', { menu_key: menuKey, error: String(err) })
        // Googlebot cannot fetch /api/ (robots.txt): keep prerendered data on failure (legal_page_prerender_fallback_v1).
        if (!cancelled) setMenu((prev) => prev || null)
      })
    return () => {
      cancelled = true
    }
  }, [menuId, menuKey, navigate, props.params.menuSlug])

  // Coordination id: valentine_page_v1 - permanent page until a published menu
  // takes this seo_slug over; the backend serves that menu on the same URL.
  // Once the sidebar lists that menu, "to be confirmed" must not show while it
  // loads or if its request fails.
  if (!menu && !props.params.menuSlug && `/menu/${menuKey}` === VALENTINE_PATH
    && !prerenderData().sidebar?.menus.some((item) => item.seo_slug === menuKey)) return <MenuSanValentin />

  if (menu === undefined) {
    return (
      <div class="page menuPage" data-testid="menu-catalog-page">
        <section class="menuBody">
          <div class="container">
            <div class="menuState" data-testid="menu-catalog-state-loading">{t('menus.preview.loading')}</div>
          </div>
        </section>
      </div>
    )
  }

  if (menu === null) {
    return (
      <MenuUnavailable
        title={t('menu.fallback.title')}
        message={t('menu.fallback.body')}
      />
    )
  }

  checkpoint('menu_catalog_menu_rendered', { menu_id: menu.id, menu_type: menu.menu_type })
  return <><MenuTemplateFor menu={menu} />{menuSEOInline(menu) ? null : <MenuSEOContent menu={menu} />}<MenuLocalLinks menu={menu} /></>
}
