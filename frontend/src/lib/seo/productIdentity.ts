import { RESTAURANT } from '../restaurant'

// Coordination id: merchant_product_identity_v1 - every schema.org Product the
// site emits spreads productIdentity(), so it always carries brand, sku and mpn.
// Search Console's merchant listings report "No global identifier provided
// (e.g. GTIN or brand)" when a Product has no identifier; gift cards and wines
// sold here have no GTIN, and brand + mpn is the identifier Google accepts
// instead. Backend mirror: internal/api/seo_product_identity.go (same brand,
// same code prefixes).
export const PRODUCT_CODE = { giftCard: 'AVC-GC-', wine: 'AVC-WINE-' } as const

export function productIdentity(prefix: string, id: number | string, brand?: string) {
  const code = `${prefix}${id}`
  return { brand: { '@type': 'Brand', name: brand || RESTAURANT.name }, sku: code, mpn: code }
}
