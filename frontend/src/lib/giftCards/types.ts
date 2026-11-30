export type GiftCardSeo = {
  title: string
  description: string
  h1: string
  canonicalUrl: string
  ogImageUrl: string
  noindex: boolean
  jsonldEnabled: boolean
}

export type GiftCardMenuRef = { id: number; name: string }

export type GiftCardProduct = {
  id: number
  slug: string
  name: string
  description: string
  priceCents: number
  currency: string
  peoplePerCard: number
  validityMonths: number
  maxPerOrder: number
  soldOut: boolean
  allowDateSelection: boolean
  requireDateSelection: boolean
  allowHolidays: boolean
  holidayExceptions: string[]
  menus: GiftCardMenuRef[]
  conditionsMd: string
  imageUrl: string
  seo: GiftCardSeo
}

export type GiftCardStatus = 'available' | 'used' | 'expired' | 'voided' | 'pending_payment'

export type GiftCard = {
  id: number
  code: string
  productName: string
  peoplePerCard: number
  menus: string[]
  qrImageUrl: string
  qrUrl: string
  status: GiftCardStatus
  redeemedAt?: string
  expiresAt: string
  bookingDate?: string
  bookingTime?: string
  recipientName?: string
  senderName?: string
  dedication?: string
}

export type GiftCardOrder = {
  number: string
  createdAt: string
  buyerName: string
  peopleTotal: number
  totalCents: number
  currency: string
  receiptPdfUrl?: string
  cardsImageUrl?: string
}

export type DayState =
  | 'available'
  | 'few'
  | 'full'
  | 'insufficient'
  | 'closed'
  | 'holiday_blocked'
  | 'holiday_allowed'
  | 'past'
  | 'out_of_validity'

export type AvailabilityDay = { date: string; state: DayState; holidayName?: string }
export type TimeSlot = { time: string; available: boolean }

export type CatalogResponse = { success: true; products: GiftCardProduct[]; stripeReady: boolean }
export type ProductResponse = { success: true; product: GiftCardProduct; related: GiftCardProduct[] }
export type AvailabilityResponse = { success: true; days: AvailabilityDay[]; slots?: Record<string, TimeSlot[]> }
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
export type DeliveryChannel = 'email' | 'whatsapp'
export type DeliveryStatus = 'pending' | 'sent' | 'failed' | 'retrying' | 'read'
export type Delivery = { channel: DeliveryChannel; status: DeliveryStatus }
export type OrderStatusResponse = { success: true; status: OrderStatus; purchaseToken?: string; deliveries?: Delivery[] }
export type QrCardResponse = { success: true; card: GiftCard; purchaseToken: string | null }
export type MyCardsResponse = { success: true; order: GiftCardOrder; cards: GiftCard[]; conditionsMd: string }

export type CartLine = { productId: number; quantity: number }

export type CheckoutPayload = {
  items: CartLine[]
  buyer: { name: string; email: string; phone: string }
  recipient?: { name: string; email: string; send: boolean }
  senderName?: string
  dedication?: string
  booking?: { date: string; time: string }
  acceptTerms: true
}

export type CheckoutResponse = { success: true; checkoutUrl: string; sessionId: string }
