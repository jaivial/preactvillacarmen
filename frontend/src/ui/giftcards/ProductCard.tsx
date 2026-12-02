import { useCallback, useMemo } from 'preact/hooks'
import { Link } from 'wouter-preact'
import { Image as ImageIcon, Users } from 'lucide-react'
import type { GiftCardProduct } from '../../lib/giftCards/types'
import { formatMoney } from '../../lib/giftCards/format'
import { MenuChip } from './MenuChip'
import { QuantityStepper } from './QuantityStepper'

export function peopleLabel(n: number): string {
  return `Para ${n} ${n === 1 ? 'persona' : 'personas'}`
}

/** GC/ProductCard — Default/Hover/Selected/Agotada (+ ProductCardSkeleton). */
export function ProductCard(props: {
  product: GiftCardProduct
  quantity: number
  onQuantityChange: (productId: number, quantity: number) => void
  onShowConditions?: (productId: number) => void
}) {
  const { product, onQuantityChange, onShowConditions } = props
  const selected = props.quantity > 0
  const price = useMemo(() => formatMoney(product.priceCents, product.currency, false), [product.priceCents, product.currency])
  const handleQty = useCallback((q: number) => onQuantityChange(product.id, q), [onQuantityChange, product.id])
  const handleConditions = useCallback(() => onShowConditions?.(product.id), [onShowConditions, product.id])
  const state = product.soldOut ? 'agotada' : selected ? 'selected' : 'default'

  return (
    <article data-ui="gc-product-card" data-state={state} class={`gc-pcard gc-pcard--${state}`}>
      <div data-slot="media" class="gc-pcard__media">
        {product.imageUrl ? (
          <img data-slot="image" src={product.imageUrl} alt="" loading="lazy" decoding="async" />
        ) : (
          <ImageIcon data-slot="image-placeholder" className="gc-pcard__ph" size={26} aria-hidden="true" />
        )}
        <span data-slot="people" class="gc-badge">
          <Users data-slot="people-icon" size={13} aria-hidden="true" />
          {peopleLabel(product.peoplePerCard)}
        </span>
        {product.soldOut ? (
          <span data-slot="soldout" class="gc-badge gc-badge--dark">
            No disponible
          </span>
        ) : null}
      </div>
      <div data-slot="body" class="gc-pcard__body">
        <header data-slot="head" class="gc-pcard__head">
          <h3 data-slot="name" class="gc-pcard__name">
            <Link data-slot="name-link" href={`/tarjetas-regalo/${product.slug}`}>
              {product.name}
            </Link>
          </h3>
          <span data-slot="price" class="gc-pcard__price">
            {price}
          </span>
        </header>
        <p data-slot="description" class="gc-pcard__desc">
          {product.description}
        </p>
        <div data-slot="menus" class="gc-chips">
          {product.menus.map((m) => (
            <MenuChip key={m.id} name={m.name} />
          ))}
        </div>
        <footer data-slot="footer" class="gc-pcard__foot">
          <button data-slot="conditions" type="button" class="gc-textlink" onClick={handleConditions}>
            Ver condiciones
          </button>
          <QuantityStepper
            value={props.quantity}
            max={product.maxPerOrder}
            onChange={handleQty}
            disabled={product.soldOut}
            label={product.name}
          />
        </footer>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div data-ui="gc-product-card" data-state="skeleton" class="gc-pcard gc-pcard--skeleton" aria-hidden="true">
      <div data-slot="media" class="gc-pcard__media gc-skel" />
      <div data-slot="body" class="gc-pcard__body">
        <div data-slot="line-1" class="gc-skel gc-skel--line" />
        <div data-slot="line-2" class="gc-skel gc-skel--line gc-skel--short" />
      </div>
    </div>
  )
}
