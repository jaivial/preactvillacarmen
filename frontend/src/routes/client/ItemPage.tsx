import { useEffect, useMemo, useState } from 'preact/hooks'
import { Link } from 'wouter-preact'
import { useI18n } from '../../lib/i18n'
import { apiGetJson } from '../../lib/api'
import { prerenderData } from '../../lib/prerenderData'
import type { SeoItemRoute, SeoItemRoutesResponse } from '../../lib/types'

// Coordination id: seo_item_routes_v1
// One page per dish and per wine that is active in the carta. The backend
// publishes the list with the slug already generated, so the page only has to
// render it and link back to the menu it belongs to.
type ItemKind = 'dish' | 'wine'

type ItemPageProps = {
  params: {
    slug?: string
  }
}

const useItemRoute = (kind: ItemKind, slug: string | undefined) => {
  const [route, setRoute] = useState<SeoItemRoute | null>(() => {
    const items = prerenderData().itemRoutes || []
    return items.find((item) => item.entity_type === kind && item.slug === slug) || null
  })

  // Always refresh: the prerendered snapshot can be older than a dish switched
  // off or on since the last build. Coordination id: seo_item_unavailable_v1
  useEffect(() => {
    let cancelled = false
    apiGetJson<SeoItemRoutesResponse>('/api/seo/item-routes')
      .then((response) => {
        if (cancelled) return
        const same = (item: SeoItemRoute) => item.entity_type === kind && item.slug === slug
        const live = (response.items || []).find(same)
        const unavailable = (response.unavailable || []).find(same)
        const match = live || (unavailable ? { ...unavailable, active: false } : undefined)
        // Coordination id: seo_item_persistent_pages_v1 - an unavailable item
        // keeps the menu link the build resolved (today's menu when its own
        // menu is no longer published).
        if (match) setRoute((prev) => (match.active === false && prev?.menu_path ? { ...match, menu_path: prev.menu_path } : match))
      })
      .catch(() => undefined)
    return () => { cancelled = true }
  }, [kind, slug])

  return route
}

const ItemDetails = (props: { route: SeoItemRoute }) => {
  const { t } = useI18n()
  const { route } = props
  const rows: { label: string; value: string }[] = []
  if (route.section) rows.push({ label: t('item.section'), value: route.section })
  if (route.menu_title) rows.push({ label: t('item.menu'), value: route.menu_title })
  if (route.tipo) rows.push({ label: t('item.wineType'), value: route.tipo })
  if (route.bodega) rows.push({ label: t('item.winery'), value: route.bodega })
  if (route.denominacion_origen) rows.push({ label: t('item.appellation'), value: route.denominacion_origen })
  if (route.graduacion) rows.push({ label: t('item.alcohol'), value: `${route.graduacion}%` })
  if (route.anyo) rows.push({ label: t('item.vintage'), value: route.anyo })
  if (route.price && route.price > 0) rows.push({ label: t('item.price'), value: `${route.price.toFixed(2).replace('.', ',')} €` })
  if (route.allergens && route.allergens.length) rows.push({ label: t('item.allergens'), value: route.allergens.join(', ') })
  if (!rows.length) return null
  return (
    <dl class="itemDetails" data-testid="seo-item-details">
      {rows.map((row) => (
        <div class="itemDetailRow" key={row.label}>
          <dt class="itemDetailLabel">{row.label}</dt>
          <dd class="itemDetailValue">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

// Coordination id: seo_item_persistent_pages_v1 - related dishes or wines that
// are in the carta today: same section first, then same menu, then the rest.
const RELATED_LIMIT = 6
// A dish name can list its variants on the following lines.
const firstLine = (value: string) => value.split(/\r?\n/)[0].replace(/[:\s-]+$/, '').trim()

const RelatedItems = (props: { route: SeoItemRoute; kind: ItemKind }) => {
  const { t, lang } = useI18n()
  const { route, kind } = props
  const related = useMemo(() => {
    const score = (item: SeoItemRoute) => (item.section && item.section === route.section ? 2 : 0) + (item.menu_title && item.menu_title === route.menu_title ? 1 : 0)
    return (prerenderData().itemRoutes || [])
      .filter((item) => item.entity_type === kind && item.active !== false && item.slug !== route.slug)
      .map((item, index) => ({ item, index, rank: score(item) }))
      .sort((a, b) => b.rank - a.rank || a.index - b.index)
      .slice(0, RELATED_LIMIT)
      .map(({ item }) => item)
  }, [route.slug, route.section, route.menu_title, kind])
  if (!related.length) return null
  return (
    <nav class="itemRelated" aria-label={t(kind === 'wine' ? 'item.related.wine' : 'item.related.dish')} data-testid="seo-item-related" data-coordination-id="seo_item_persistent_pages_v1">
      <h2 class="itemRelatedTitle" data-testid="seo-item-related-title">{t(kind === 'wine' ? 'item.related.wine' : 'item.related.dish')}</h2>
      <ul class="itemRelatedList" data-testid="seo-item-related-list">
        {related.map((item) => (
          <li class="itemRelatedEntry" key={item.path} data-testid={`seo-item-related-${item.slug}`}>
            <Link href={lang === 'en' ? `/en${item.path}` : item.path} data-testid={`seo-item-related-link-${item.slug}`}>
              {firstLine(lang === 'es' ? item.name : item.name_en || item.name)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

const ItemPage = (props: { kind: ItemKind; slug?: string }) => {
  const { t, lang } = useI18n()
  const route = useItemRoute(props.kind, props.slug)
  const name = route ? (lang === 'es' ? route.name : route.name_en || route.name) : ''
  const description = route ? (lang === 'es' ? route.description : route.description_en || route.description) : ''

  if (!route) {
    return (
      <div class="page">
        <section class="page-hero">
          <div class="container">
            <h1 class="page-title">{t('item.notFound')}</h1>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div class="page itemPage">
      <section class="page-hero">
        <div class="container">
          <h1 class="page-title">{name}</h1>
          {route.menu_title ? <p class="page-subtitle">{route.menu_title}</p> : null}
        </div>
      </section>

      <section class="menuBody">
        <div class="container">
          {route.photo ? (
            <img
              class="itemPhoto"
              src={route.photo}
              alt={name}
              width="720"
              height="480"
              loading="lazy"
              decoding="async"
              data-testid="seo-item-photo"
            />
          ) : null}
          {route.active === false ? (
            <p class="itemUnavailable" role="status" data-testid="seo-item-unavailable" data-coordination-id="seo_item_unavailable_v1">
              {t(props.kind === 'wine' ? 'item.unavailable.wine' : 'item.unavailable.dish')}
            </p>
          ) : null}
          {description ? <p class="itemDescription">{description}</p> : null}
          <p class="itemIntro">
            {props.kind === 'wine'
              ? (lang === 'es'
                ? `${name} es de nuestra carta de vinos de Alquería Villa Carmen, restaurante mediterráneo en Catarroja (Valencia). Puedes ver la carta completa o reservar mesa.`
                : `${name} is from the wine list of Alqueria Villa Carmen, a Mediterranean restaurant in Catarroja (Valencia). You can see the full wine list or book a table.`)
              : route.active === false
                ? (lang === 'es'
                  ? `${name} es uno de los platos de temporada de Alquería Villa Carmen, restaurante de arroces y cocina mediterránea en Catarroja (Valencia). Consulta la carta de hoy y reserva tu mesa.`
                  : `${name} is one of the seasonal dishes of Alqueria Villa Carmen, a rice and Mediterranean restaurant in Catarroja (Valencia). Check today’s menu and book your table.`)
                : (lang === 'es'
                  ? `${name} forma parte de nuestra carta en Alquería Villa Carmen, restaurante mediterráneo en Catarroja (Valencia). Consulta el ${route.menu_title || 'menú'} completo y reserva tu mesa.`
                  : `${name} is on our menu at Alqueria Villa Carmen, a Mediterranean restaurant in Catarroja (Valencia). Check the full ${route.menu_title || 'menu'} and book your table.`)}
          </p>
          <ItemDetails route={route} />
          <div class="itemActions">
            {route.menu_path ? (
              <Link class="btn btnPrimary" href={route.menu_path} data-testid="seo-item-menu-link">
                {t(route.active === false && props.kind === 'dish' ? 'item.seeTodayMenu' : 'item.seeMenu')}
              </Link>
            ) : null}
            {props.kind === 'wine' ? (
              <Link class="btn btnSecondary" href="/vinos" data-testid="seo-item-wine-list-link">
                {t('item.seeWines')}
              </Link>
            ) : null}
            <Link class="btn btnSecondary" href="/reservas" data-testid="seo-item-book-link">
              {t('item.book')}
            </Link>
          </div>
          <RelatedItems route={route} kind={props.kind} />
        </div>
      </section>
    </div>
  )
}

export function PlatoPage(props: ItemPageProps) {
  return <ItemPage kind="dish" slug={props.params?.slug} />
}

export function VinoPage(props: ItemPageProps) {
  return <ItemPage kind="wine" slug={props.params?.slug} />
}
