import { apiGetJson } from '../api'
import type {
  AvailabilityResponse,
  CatalogResponse,
  CheckoutPayload,
  CheckoutResponse,
  MyCardsResponse,
  OrderStatusResponse,
  ProductResponse,
  QrCardResponse,
} from './types'

/**
 * Cliente de /api/gift-cards (docs/gift-cards/CONTRACT.md).
 * Solo con VITE_GC_MOCKS=1 en desarrollo se usan mocks locales (import diferido, fuera del bundle de producción).
 */
const USE_MOCKS = import.meta.env.DEV && import.meta.env.VITE_GC_MOCKS === '1'

async function withMock<T>(real: () => Promise<T>, mock: (m: typeof import('./mocks')) => T | Promise<T>): Promise<T> {
  if (USE_MOCKS) return mock(await import('./mocks'))
  return real()
}

let catalogPromise: Promise<CatalogResponse> | null = null

/** Catálogo cacheado por sesión de página (lo comparten header y P1). */
export function fetchCatalog(force = false): Promise<CatalogResponse> {
  if (!catalogPromise || force) {
    catalogPromise = withMock(
      () => apiGetJson<CatalogResponse>('/api/gift-cards'),
      (m) => m.mockCatalog(),
    ).catch((err) => {
      catalogPromise = null
      throw err
    })
  }
  return catalogPromise
}

export function fetchProduct(slug: string): Promise<ProductResponse> {
  return withMock(
    () => apiGetJson<ProductResponse>(`/api/gift-cards/${encodeURIComponent(slug)}`),
    (m) => m.mockProduct(slug),
  )
}

export function fetchAvailability(month: string, people: number, productIds: number[]): Promise<AvailabilityResponse> {
  const qs = new URLSearchParams({ month, people: String(people), productIds: productIds.join(',') })
  return withMock(
    () => apiGetJson<AvailabilityResponse>(`/api/gift-cards/availability?${qs.toString()}`),
    (m) => m.mockAvailability(month, people),
  )
}

export function postCheckout(payload: CheckoutPayload): Promise<CheckoutResponse> {
  return withMock(
    () =>
      apiGetJson<CheckoutResponse>('/api/gift-cards/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    (m) => m.mockCheckout(),
  )
}

export function fetchOrderStatus(sessionId: string): Promise<OrderStatusResponse> {
  return withMock(
    () => apiGetJson<OrderStatusResponse>(`/api/gift-cards/orders/${encodeURIComponent(sessionId)}`),
    (m) => m.mockOrderStatus(sessionId),
  )
}

export function fetchMyCards(token: string): Promise<MyCardsResponse> {
  return withMock(
    () => apiGetJson<MyCardsResponse>(`/api/gift-cards/t/${encodeURIComponent(token)}`),
    (m) => m.mockMyCards(token),
  )
}

export function postRecover(email: string): Promise<{ success: true }> {
  return withMock(
    () =>
      apiGetJson<{ success: true }>('/api/gift-cards/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      }),
    () => ({ success: true as const }),
  )
}

export function fetchQrCard(qrToken: string): Promise<QrCardResponse> {
  return withMock(
    () => apiGetJson<QrCardResponse>(`/api/gift-cards/qr/${encodeURIComponent(qrToken)}`),
    (m) => m.mockQrCard(qrToken),
  )
}

/** UUID (v7 u otro) bien formado: evita peticiones inútiles con tokens rotos. */
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}
