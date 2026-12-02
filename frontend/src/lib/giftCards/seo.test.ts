import { describe, it, expect } from 'vitest'
import { productJsonLd } from './seo'
import { mockCatalog } from './mocks'

describe('productJsonLd', () => {
  it('builds Product + Offer with price and availability', () => {
    const p = mockCatalog().products[1]
    const [product, crumbs] = productJsonLd(p, 'https://x.test') as any[]
    expect(product['@type']).toBe('Product')
    expect(product.offers).toEqual(expect.objectContaining({ price: '90.00', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' }))
    expect(crumbs.itemListElement[2].item).toBe('https://x.test/tarjetas-regalo/menu-degustacion-2')
  })
  it('marks sold out products', () => {
    const p = { ...mockCatalog().products[0], soldOut: true }
    expect((productJsonLd(p, 'https://x.test')[0] as any).offers.availability).toBe('https://schema.org/SoldOut')
  })
})
