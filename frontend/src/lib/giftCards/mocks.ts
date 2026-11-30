import type {
  AvailabilityResponse,
  CatalogResponse,
  CheckoutResponse,
  DayState,
  GiftCard,
  GiftCardProduct,
  MyCardsResponse,
  OrderStatusResponse,
  ProductResponse,
  QrCardResponse,
} from './types'

// Solo desarrollo: datos de ejemplo del diseño Figma (sección 04).
const CONDITIONS = [
  '- Válida 12 meses desde la compra.',
  '- Canjeable solo en los menús indicados.',
  '- No válida en festivos (Navidad, Año Nuevo, Reyes, Día del Padre/Madre, San Valentín) salvo fechas habilitadas.',
  '- Imprescindible reservar con antelación. Sujeto a disponibilidad.',
  '- No canjeable por dinero. No acumulable a otras promociones.',
].join('\n')

const MENUS = [
  { id: 1, name: 'Menú degustación' },
  { id: 2, name: 'Menú fin de semana' },
]

function product(id: number, slug: string, name: string, euros: number, people: number, extra: Partial<GiftCardProduct> = {}): GiftCardProduct {
  return {
    id,
    slug,
    name,
    description: 'Entrantes, arroz a elegir, postre y bebida. Ideal para aniversarios.',
    priceCents: euros * 100,
    currency: 'EUR',
    peoplePerCard: people,
    validityMonths: 12,
    maxPerOrder: 10,
    soldOut: false,
    allowDateSelection: true,
    requireDateSelection: false,
    allowHolidays: false,
    holidayExceptions: ['2027-02-14', '2027-03-19'],
    menus: MENUS,
    conditionsMd: CONDITIONS,
    imageUrl: '',
    seo: { title: '', description: '', h1: '', canonicalUrl: '', ogImageUrl: '', noindex: false, jsonldEnabled: true },
    ...extra,
  }
}

const PRODUCTS: GiftCardProduct[] = [
  product(1, 'vale-comida-1', 'Vale comida para 1', 35, 1),
  product(2, 'menu-degustacion-2', 'Menú degustación para 2', 90, 2, {
    description:
      'Entrantes de temporada, arroz a elegir (paella valenciana, arroz del senyoret o negro), postre casero y bebida. Una experiencia en plena huerta de Catarroja.',
    seo: { title: 'Tarjeta regalo Menú degustación para 2', description: 'Regala una comida para 2 en Alquería Villa Carmen.', h1: 'Tarjeta regalo Menú degustación para 2', canonicalUrl: '', ogImageUrl: '', noindex: false, jsonldEnabled: true },
  }),
  product(3, 'menu-fin-de-semana-2', 'Menú fin de semana para 2', 64, 2),
  product(4, 'arroz-y-vino-4', 'Arroz y vino para 4', 140, 4),
  product(5, 'cena-nochevieja', 'Cena de Nochevieja', 120, 1, { soldOut: true }),
  product(6, 'experiencia-familiar', 'Experiencia familiar', 180, 6),
]

export function mockCatalog(): CatalogResponse {
  return { success: true, products: PRODUCTS, stripeReady: true }
}

export function mockProduct(slug: string): ProductResponse {
  const p = PRODUCTS.find((x) => x.slug === slug)
  if (!p) throw new Error('HTTP 404 (mock)')
  return { success: true, product: p, related: PRODUCTS.filter((x) => x.id !== p.id && !x.soldOut).slice(0, 3) }
}

export function mockAvailability(month: string, people: number): AvailabilityResponse {
  const [y, m] = month.split('-').map(Number)
  const days = new Date(y, m, 0).getDate()
  const today = new Date().toISOString().slice(0, 10)
  const out: AvailabilityResponse = { success: true, days: [], slots: {} }
  for (let d = 1; d <= days; d++) {
    const date = `${month}-${String(d).padStart(2, '0')}`
    const dow = new Date(y, m - 1, d).getDay()
    let state: DayState = 'available'
    let holidayName: string | undefined
    if (date < today) state = 'past'
    else if (dow === 1) state = 'closed'
    else if (d === 14) { state = 'holiday_allowed'; holidayName = 'San Valentín' }
    else if (d === 15) state = people > 8 ? 'insufficient' : 'full'
    else if (d === 20) { state = 'holiday_blocked'; holidayName = 'Festivo' }
    else if (d % 5 === 4) state = 'few'
    out.days.push({ date, state, holidayName })
    if (state === 'available' || state === 'few' || state === 'holiday_allowed') {
      out.slots![date] = ['13:30', '14:00', '14:30', '15:00'].map((time, i) => ({ time, available: i < 3 }))
    }
  }
  return out
}

export function mockCheckout(): CheckoutResponse {
  const sessionId = 'cs_test_mock_' + Date.now()
  return { success: true, sessionId, checkoutUrl: `/tarjetas-regalo/pedido/${sessionId}` }
}

const MOCK_TOKEN = '0190f0a2-7c1e-7b3a-9f00-1a2b3c4d5e6f' // gitleaks:allow (fake UUIDv7 mock token)
const startedAt = new Map<string, number>()

export function mockOrderStatus(sessionId: string): OrderStatusResponse {
  if (sessionId.includes('fail')) return { success: true, status: 'failed' }
  if (!startedAt.has(sessionId)) startedAt.set(sessionId, Date.now())
  const paid = Date.now() - (startedAt.get(sessionId) || 0) > 3000
  return paid
    ? { success: true, status: 'paid', purchaseToken: MOCK_TOKEN, deliveries: [{ channel: 'email', status: 'sent' }, { channel: 'whatsapp', status: 'sent' }] }
    : { success: true, status: 'pending' }
}

export function mockQrCard(qrToken: string): QrCardResponse {
  const card = mockMyCards(MOCK_TOKEN).cards.find((c) => c.qrUrl.endsWith(qrToken))
  if (!card) throw new Error('HTTP 404 (mock)')
  return { success: true, card, purchaseToken: null }
}

export function mockMyCards(token: string): MyCardsResponse {
  if (token !== MOCK_TOKEN) throw new Error('HTTP 404 (mock)')
  const base = (i: number, name: string, ppl: number, status: GiftCard['status']): GiftCard => ({
    id: i,
    code: 'VC-7F3A-91KD',
    productName: name,
    peoplePerCard: ppl,
    menus: MENUS.map((m) => m.name),
    qrImageUrl: '',
    qrUrl: `/gc/v/${MOCK_TOKEN}`,
    status,
    redeemedAt: status === 'used' ? '2027-02-14T21:10:00' : undefined,
    expiresAt: '2027-12-31',
    bookingDate: '2027-02-14',
    bookingTime: '21:00',
    recipientName: 'Laura',
    senderName: 'Marcos',
    dedication: '¡Feliz aniversario!',
  })
  return {
    success: true,
    order: { number: 'GC-2027-0042', createdAt: '2027-01-14T10:00:00', buyerName: 'Marcos', peopleTotal: 10, totalCents: 43000, currency: 'EUR', receiptPdfUrl: '', cardsImageUrl: '' },
    cards: [
      base(1, 'Menú degustación para 2', 2, 'available'),
      base(2, 'Menú degustación para 2', 2, 'used'),
      base(3, 'Vale comida para 1', 1, 'available'),
      base(4, 'Vale comida para 1', 1, 'expired'),
      base(5, 'Menú degustación para 2', 2, 'available'),
      base(6, 'Menú degustación para 2', 2, 'available'),
    ],
    conditionsMd: CONDITIONS,
  }
}
