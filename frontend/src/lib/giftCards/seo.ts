import type { GiftCardProduct } from './types'
import { PRODUCT_CODE, productIdentity } from '../seo/productIdentity'

export function productJsonLd(p: GiftCardProduct, origin: string): unknown[] {
  const url = p.seo.canonicalUrl || `${origin}/tarjetas-regalo/${p.slug}`
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.seo.h1 || p.name,
      description: p.seo.description || p.description,
      image: p.seo.ogImageUrl || p.imageUrl || undefined,
      url,
      ...productIdentity(PRODUCT_CODE.giftCard, p.id),
      offers: {
        '@type': 'Offer',
        price: (p.priceCents / 100).toFixed(2),
        priceCurrency: p.currency,
        availability: p.soldOut ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
        url,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Tarjetas regalo', item: `${origin}/tarjetas-regalo` },
        { '@type': 'ListItem', position: 3, name: p.name, item: url },
      ],
    },
  ]
}
