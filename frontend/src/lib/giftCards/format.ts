import type { CartLine, GiftCardProduct } from './types'

export function formatMoney(cents: number, currency = 'EUR', withDecimals = true): string {
  const value = cents / 100
  const decimals = withDecimals ? 2 : Number.isInteger(value) ? 0 : 2
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export type CartTotals = { cards: number; people: number; totalCents: number }

/** people = Σ quantity × people_per_card (contrato §Reglas). */
export function computeCartTotals(lines: CartLine[], products: GiftCardProduct[]): CartTotals {
  const byId = new Map(products.map((p) => [p.id, p]))
  return lines.reduce<CartTotals>(
    (acc, line) => {
      const p = byId.get(line.productId)
      if (!p || line.quantity <= 0) return acc
      acc.cards += line.quantity
      acc.people += line.quantity * p.peoplePerCard
      acc.totalCents += line.quantity * p.priceCents
      return acc
    },
    { cards: 0, people: 0, totalCents: 0 },
  )
}

/** "1 tarjeta" / "2 tarjetas". */
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

export function clampQuantity(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(Math.floor(value), Math.max(0, max)))
}

/** Modo de fecha agregado: obligatoria si alguna la requiere; permitida si todas la permiten. */
export type DateMode = 'none' | 'optional' | 'required'
export function resolveDateMode(products: GiftCardProduct[]): DateMode {
  if (products.length === 0) return 'none'
  if (products.some((p) => !p.allowDateSelection)) return 'none'
  if (products.some((p) => p.requireDateSelection)) return 'required'
  return 'optional'
}

export function formatDateEs(iso: string | undefined): string {
  if (!iso) return ''
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!m) return iso
  return `${m[3]}/${m[2]}/${m[1]}`
}

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
export function formatBookingEs(date?: string, time?: string): string {
  if (!date) return ''
  const d = new Date(`${date}T12:00:00`)
  const wd = Number.isNaN(d.getTime()) ? '' : `${WEEKDAYS[d.getDay()]} `
  return `${wd}${formatDateEs(date)}${time ? ` · ${time}` : ''}`
}

/** Convierte conditions_md simple (líneas "- " o "• ") en lista de items. */
export function conditionsToItems(md: string): string[] {
  return (md || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*([-*•]|\d+\.)\s+/, '').trim())
    .filter(Boolean)
}

/** Backoff de polling: 2s → 10s (P3b). */
export function nextPollDelay(attempt: number): number {
  return Math.min(10_000, 2_000 * Math.pow(1.5, Math.max(0, attempt)))
}
