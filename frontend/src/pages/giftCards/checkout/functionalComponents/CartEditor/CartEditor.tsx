import { useMemo } from 'preact/hooks'
import type { CartLine, GiftCardProduct } from '../../../../../lib/giftCards/types'
import { formatMoney } from '../../../../../lib/giftCards/format'
import { PeopleSummary, QuantityStepper, type PeopleLine } from '../../../../../ui/giftcards'

export function CartEditor(props: {
  detailed: Array<{ line: CartLine; product: GiftCardProduct }>
  people: number
  onQuantity: (productId: number, quantity: number) => void
}) {
  const peopleLines = useMemo<PeopleLine[]>(
    () => props.detailed.map(({ line, product }) => ({ key: product.id, name: product.name, quantity: line.quantity, peoplePerCard: product.peoplePerCard })),
    [props.detailed],
  )
  return (
    <section data-ui="gc-cart-editor" class="gc-panel">
      <h2 data-slot="title" class="gc-panel__title">Tus tarjetas</h2>
      {props.detailed.map(({ line, product }) => (
        <div data-slot="line" key={product.id} class="gc-line">
          <div data-slot="line-info">
            <p data-slot="line-name" class="gc-line__name">{product.name}</p>
            <p data-slot="line-meta" class="gc-line__meta">
              {product.peoplePerCard} pers./tarjeta · {formatMoney(product.priceCents, product.currency, false)}
            </p>
          </div>
          <QuantityStepper value={line.quantity} max={product.maxPerOrder} label={product.name} onChange={(q) => props.onQuantity(product.id, q)} />
        </div>
      ))}
      <PeopleSummary lines={peopleLines} people={props.people} />
    </section>
  )
}
