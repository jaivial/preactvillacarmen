import { useCallback, useEffect, useMemo, useState } from 'preact/hooks'
import { Link, useLocation } from 'wouter-preact'
import { Gift, Image as ImageIcon, Plus } from 'lucide-react'
import { fetchProduct } from '../../../lib/giftCards/api'
import { useGiftCart } from '../../../lib/giftCards/useCart'
import { formatDateEs, formatMoney } from '../../../lib/giftCards/format'
import { productJsonLd } from '../../../lib/giftCards/seo'
import type { ProductResponse } from '../../../lib/giftCards/types'
import { Alert, ConditionsAccordion, MenuChip, ProductCard, QuantityStepper, StatusPill, peopleLabel } from '../../../ui/giftcards'
import { GiftCardsGuard, GiftLoadError, GiftNotFound } from '../shared/GiftCardsGuard'
import { errorStatus } from '../../../lib/giftCards/useCatalog'
import { usePageHead } from '../shared/hooks/usePageHead'
import { LANDING_FAQ } from './constants/faq'
import { Users } from 'lucide-react'

function LandingContent(props: { slug: string }) {
  const [data, setData] = useState<ProductResponse | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [qty, setQty] = useState(1)
  const [alertOpen, setAlertOpen] = useState(true)
  const [, navigate] = useLocation()

  useEffect(() => {
    let alive = true
    setData(null)
    setNotFound(false)
    setLoadError(false)
    fetchProduct(props.slug)
      .then((res) => alive && setData(res))
      .catch((err: unknown) => {
        if (!alive) return
        if (errorStatus(err) === 404) setNotFound(true)
        else setLoadError(true)
      })
    return () => {
      alive = false
    }
  }, [props.slug])

  const product = data?.product
  const allProducts = useMemo(() => (data ? [data.product, ...data.related] : []), [data])
  const cart = useGiftCart(allProducts)

  const head = useMemo(() => {
    if (!product) return null
    const origin = window.location.origin
    const title = product.seo.title || `Tarjeta regalo ${product.name} · Alquería Villa Carmen`
    const description = product.seo.description || product.description
    const canonical = product.seo.canonicalUrl || `${origin}/tarjetas-regalo/${product.slug}`
    const image = product.seo.ogImageUrl || product.imageUrl
    return {
      title,
      description,
      canonical,
      robots: product.seo.noindex ? 'noindex, follow' : 'index, follow',
      og: { 'og:type': 'product', 'og:title': title, 'og:description': description, 'og:url': canonical, 'og:image': image },
      jsonLd: product.seo.jsonldEnabled ? productJsonLd(product, origin) : [],
    }
  }, [product])
  usePageHead(head)

  const conditions = useMemo(() => product?.conditionsMd ?? '', [product])
  const price = useMemo(() => (product ? formatMoney(product.priceCents, product.currency, false) : ''), [product])
  const buyLabel = useMemo(() => (product ? formatMoney(product.priceCents * qty, product.currency, false) : ''), [product, qty])
  const holidayNote = useMemo(() => {
    if (!product || product.allowHolidays) return ''
    const ex = product.holidayExceptions.map((d) => formatDateEs(d).slice(0, 5)).join(', ')
    return ex ? `No válida en festivos salvo: ${ex} (habilitadas).` : 'No válida en festivos.'
  }, [product])
  const onBuy = useCallback(() => {
    if (!product) return
    cart.setQuantity(product.id, cart.quantityOf(product.id) + qty)
    navigate('/tarjetas-regalo/checkout')
  }, [product, qty, cart, navigate])
  const closeAlert = useCallback(() => setAlertOpen(false), [])

  if (notFound) return <GiftNotFound title="Esta tarjeta regalo no está disponible" backHref="/tarjetas-regalo" backLabel="Ver todas las tarjetas regalo" />
  if (loadError) return <GiftLoadError />
  if (!product || !data) return <div data-ui="gc-landing-page" data-state="loading" class="gc-page" aria-busy="true" />

  return (
    <div data-ui="gc-landing-page" class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        <nav data-slot="breadcrumbs" aria-label="Migas de pan">
          <ol data-slot="crumbs" class="gc-crumbs">
            <li data-slot="crumb"><Link data-slot="crumb-link" href="/">Inicio</Link></li>
            <li data-slot="crumb"><Link data-slot="crumb-link" href="/tarjetas-regalo">Tarjetas regalo</Link></li>
            <li data-slot="crumb" aria-current="page">{product.name}</li>
          </ol>
        </nav>
        <section data-slot="main" class="gc-landing">
          <div data-slot="media" class="gc-landing__media">
            <div data-slot="image" class="gc-landing__img">
              {product.imageUrl ? (
                <img data-slot="image-img" src={product.imageUrl} alt={product.name} decoding="async" fetchpriority="high" />
              ) : (
                <ImageIcon data-slot="image-placeholder" size={32} aria-hidden="true" />
              )}
            </div>
          </div>
          <div data-slot="info" class="gc-landing__info">
            <div data-slot="badges" class="gc-chips">
              <span data-slot="people" class="gc-badge"><Users data-slot="people-icon" size={13} aria-hidden="true" /> {peopleLabel(product.peoplePerCard)}</span>
              <StatusPill status={product.soldOut ? 'voided' : 'available'} label={product.soldOut ? 'Agotada' : 'Disponible'} />
            </div>
            <h1 data-slot="title" class="gc-h1">{product.seo.h1 || product.name}</h1>
            <p data-slot="price" class="gc-landing__price">{price}</p>
            <p data-slot="description" class="gc-landing__desc">{product.description}</p>
            {product.menus.length ? (
              <div data-slot="menus">
                <p data-slot="menus-title" class="gc-label">Válida en</p>
                <div data-slot="menus-list" class="gc-chips">
                  {product.menus.map((m) => (
                    <MenuChip key={m.id} name={m.name} />
                  ))}
                </div>
              </div>
            ) : null}
            <div data-slot="buy" class="gc-landing__buy">
              <QuantityStepper value={qty} min={1} max={product.maxPerOrder} onChange={setQty} disabled={product.soldOut} label={product.name} />
              <button data-slot="buy-btn" data-testid="gc-buy" type="button" class="gc-btn gc-btn--primary" disabled={product.soldOut} onClick={onBuy}>
                Comprar · {buyLabel} <Gift data-slot="buy-icon" size={15} aria-hidden="true" />
              </button>
            </div>
            {holidayNote && alertOpen ? (
              <Alert tone="warning" title="Atención" onClose={closeAlert}>
                {holidayNote}
              </Alert>
            ) : null}
            <ConditionsAccordion md={conditions} defaultOpen />
          </div>
        </section>

        <h2 data-slot="faq-title" class="gc-h2">Preguntas frecuentes</h2>
        <div data-slot="faq" class="gc-faq">
          {LANDING_FAQ.map((f) => (
            <details data-slot="faq-item" key={f.q}>
              <summary data-slot="faq-q">
                {f.q} <Plus data-slot="faq-icon" size={16} aria-hidden="true" />
              </summary>
              <p data-slot="faq-a">{f.a}</p>
            </details>
          ))}
        </div>

        {data.related.length ? (
          <>
            <h2 data-slot="related-title" class="gc-h2">Otras tarjetas</h2>
            <div data-slot="related" class="gc-products">
              {data.related.map((p) => (
                <ProductCard key={p.id} product={p} quantity={cart.quantityOf(p.id)} onQuantityChange={cart.setQuantity} />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

export function GiftCardsLandingPage(props: { params: { slug: string } }) {
  return (
    <GiftCardsGuard>
      <LandingContent slug={props.params.slug} />
    </GiftCardsGuard>
  )
}
