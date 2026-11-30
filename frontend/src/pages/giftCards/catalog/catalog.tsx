import { useCallback, useMemo, useState } from 'preact/hooks'
import { useLocation } from 'wouter-preact'
import { ChevronDown, ChevronRight, FileText } from 'lucide-react'
import { useGiftCatalog } from '../../../lib/giftCards/useCatalog'
import { useGiftCart } from '../../../lib/giftCards/useCart'
import { conditionsToItems, formatMoney, plural } from '../../../lib/giftCards/format'
import { ConditionsAccordion, ProductCard, ProductCardSkeleton } from '../../../ui/giftcards'
import { GiftCardsGuard } from '../shared/GiftCardsGuard'
import { HeroArt } from './functionalComponents/HeroArt/HeroArt'
import { HowItWorks } from './functionalComponents/HowItWorks/HowItWorks'
import { usePageHead } from '../shared/hooks/usePageHead'

function CatalogContent() {
  const { data, loading } = useGiftCatalog()
  const products = useMemo(() => data?.products ?? [], [data])
  const { quantityOf, setQuantity, totals } = useGiftCart(products)
  const [, navigate] = useLocation()
  const [conditionsOpen, setConditionsOpen] = useState(0)
  usePageHead(useMemo(() => ({ title: 'Tarjetas regalo · Alquería Villa Carmen', description: 'Regala una comida en la Alquería Villa Carmen. Compra online y recíbela al momento por email y WhatsApp.' }), []))

  const conditions = useMemo(() => conditionsToItems(products[0]?.conditionsMd ?? ''), [products])
  const heroProduct = useMemo(() => products.find((p) => !p.soldOut) ?? products[0], [products])
  const totalLabel = useMemo(() => formatMoney(totals.totalCents), [totals.totalCents])
  const goCheckout = useCallback(() => navigate('/tarjetas-regalo/checkout'), [navigate])
  const showConditions = useCallback(() => {
    setConditionsOpen((n) => n + 1)
    requestAnimationFrame(() => document.getElementById('gc-conditions')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }, [])
  const scrollToGrid = useCallback(() => document.getElementById('gc-grid')?.scrollIntoView({ behavior: 'smooth' }), [])

  return (
    <div data-ui="gc-catalog-page" class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        <section data-slot="hero" class="gc-hero">
          <div data-slot="hero-copy">
            <p data-slot="eyebrow" class="gc-eyebrow">Regala Villa Carmen</p>
            <h1 data-slot="title" class="gc-h1">Tarjetas regalo</h1>
            <p data-slot="lead" class="gc-hero__lead">
              Una comida en la Alquería, para 1, para 2 o para toda la familia. Compra online, recíbela al momento por email y WhatsApp y canjéala con su código QR.
            </p>
            <div data-slot="ctas" class="gc-hero__ctas">
              <button data-slot="choose" type="button" class="gc-btn gc-btn--primary" onClick={scrollToGrid}>
                Elegir tarjeta <ChevronDown data-slot="choose-icon" size={16} aria-hidden="true" />
              </button>
              <button data-slot="conditions" type="button" class="gc-btn gc-btn--link" onClick={showConditions}>
                Ver condiciones <FileText data-slot="conditions-icon" size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
          <HeroArt product={heroProduct} />
        </section>

        <h2 data-slot="how-title" class="gc-h2">Cómo funciona</h2>
        <HowItWorks />

        <div data-slot="grid-head" class="gc-gridhead" id="gc-grid">
          <h2 data-slot="grid-title" class="gc-h2">Elige tu tarjeta</h2>
          <small data-slot="vat">Precios con IVA incluido</small>
        </div>
        <div data-slot="products" class="gc-products">
          {loading
            ? Array.from({ length: 3 }, (_, i) => <ProductCardSkeleton key={i} />)
            : products.map((p) => <ProductCard key={p.id} product={p} quantity={quantityOf(p.id)} onQuantityChange={setQuantity} onShowConditions={showConditions} />)}
        </div>

        <ConditionsAccordion key={conditionsOpen} id="gc-conditions" items={conditions} defaultOpen={conditionsOpen > 0} />

        {totals.cards > 0 ? (
          <div data-slot="cartbar" class="gc-cartbar" role="region" aria-label="Tu selección">
            <div data-slot="cartbar-info">
              <strong data-slot="cartbar-count">
                {plural(totals.cards, 'tarjeta', 'tarjetas')} · {plural(totals.people, 'comensal', 'comensales')}
              </strong>
              <small data-slot="cartbar-total">Total {totalLabel}</small>
            </div>
            <button data-slot="cartbar-continue" data-testid="gc-continue" type="button" class="gc-btn gc-btn--light" onClick={goCheckout}>
              Continuar <ChevronRight data-slot="cartbar-icon" size={16} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function GiftCardsCatalogPage() {
  return (
    <GiftCardsGuard>
      <CatalogContent />
    </GiftCardsGuard>
  )
}
