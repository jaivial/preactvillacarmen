import type { BuyerFormValue } from '../../../../ui/giftcards'
import type { CartLine, CheckoutPayload } from '../../../../lib/giftCards/types'

export function buildCheckoutPayload(lines: CartLine[], buyer: BuyerFormValue, booking: { date?: string; time?: string } | null): CheckoutPayload {
  const payload: CheckoutPayload = {
    items: lines.filter((l) => l.quantity > 0).map((l) => ({ productId: l.productId, quantity: l.quantity })),
    buyer: { name: buyer.name.trim(), email: buyer.email.trim(), phone: buyer.phone.trim() },
    acceptTerms: true,
  }
  if (buyer.recipientName.trim() || buyer.sendToRecipient) {
    payload.recipient = { name: buyer.recipientName.trim(), email: buyer.recipientEmail.trim(), send: buyer.sendToRecipient }
  }
  if (buyer.senderName.trim()) payload.senderName = buyer.senderName.trim()
  if (buyer.dedication.trim()) payload.dedication = buyer.dedication.trim()
  if (booking?.date && booking.time) payload.booking = { date: booking.date, time: booking.time }
  return payload
}
