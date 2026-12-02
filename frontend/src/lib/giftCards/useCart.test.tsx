import { render } from 'preact'
import { act } from 'preact/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useGiftCart } from './useCart'
import { loadCart } from './cart'
import type { GiftCardProduct } from './types'

const product = { id: 1, maxPerOrder: 10, soldOut: false, priceCents: 4000, peoplePerCard: 1 } as unknown as GiftCardProduct

describe('useGiftCart', () => {
  let root: HTMLDivElement
  beforeEach(() => { sessionStorage.clear(); root = document.createElement('div'); document.body.appendChild(root) })
  afterEach(() => { render(null, root); root.remove() })

  it('persists the cart synchronously so a navigation right after setQuantity keeps it', () => {
    let buy: () => void = () => {}
    function Buyer() {
      const cart = useGiftCart([product])
      buy = () => cart.setQuantity(1, 2)
      return <span data-testid="buyer" />
    }
    act(() => { render(<Buyer />, root) })
    act(() => { buy(); render(null, root) })
    expect(loadCart()).toEqual([{ productId: 1, quantity: 2 }])
  })
})

