import type { CartLine } from './types'

const KEY = 'vc.giftCards.cart.v1'

export function loadCart(): CartLine[] {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((l): l is CartLine => !!l && typeof l.productId === 'number' && typeof l.quantity === 'number')
      .filter((l) => l.quantity > 0)
  } catch {
    return []
  }
}

export function saveCart(lines: CartLine[]): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(lines.filter((l) => l.quantity > 0)))
  } catch {
    /* storage no disponible */
  }
}

export function setLineQuantity(lines: CartLine[], productId: number, quantity: number): CartLine[] {
  const rest = lines.filter((l) => l.productId !== productId)
  return quantity > 0 ? [...rest, { productId, quantity }].sort((a, b) => a.productId - b.productId) : rest
}
