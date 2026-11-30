import { apiGetJson } from '../api'
import type {
  AvailabilityResponse,
  CatalogResponse,
  CheckoutPayload,
  CheckoutResponse,
  MyCardsResponse,
  OrderStatusResponse,
  ProductResponse,
} from './types'

/**
 * Cliente de /api/gift-cards (docs/gift-cards/CONTRACT.md).
 * En desarrollo, si el backend aún no expone la ruta (404/503/red) o VITE_GC_MOCKS=1,
 * se usan mocks locales (cargados de forma diferida, fuera del bundle de producción).
 */
const FORCE_MOCKS = import.meta.env.VITE_GC_MOCKS === '1'
const DEV = import.meta.env.DEV

async function withMock<T>(real: () => Promise<T>, mock: (m: typeof import('./mocks')) => T | Promise<T>): Promise<T> {
  if (DEV && FORCE_MOCKS) return mock(await import('./mocks'))
  try {
    return await real()
  } catch (err) {
    if (DEV) {
      const msg = err instanceof Error ? err.message : ''
      if (/HTTP 404|HTTP 503|HTTP 502|no disponible|Failed to fetch|JSON/i.test(msg) || !msg) {
        console.warn('[gift-cards] backend no disponible, usando mocks:', msg)
        return mock(await import('./mocks'))
      }
    }
    throw err
  }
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

/** UUID (v7 u otro) bien formado: evita peticiones inútiles con tokens rotos. */
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}
