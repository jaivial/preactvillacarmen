import { useMemo } from 'preact/hooks'
import { Gift, Users, UtensilsCrossed, CalendarDays, Clock, CircleCheck, Ban } from 'lucide-react'
import type { GiftCard } from '../../lib/giftCards/types'
import { formatBookingEs, formatDateEs } from '../../lib/giftCards/format'
import { QRCode } from './QRCode'

/** GC/Voucher — tarjeta con QR. Layout vertical (P3) u horizontal (P4). */
export function Voucher(props: { card: GiftCard; index: number; total: number; layout?: 'vertical' | 'horizontal' }) {
  const { card } = props
  const layout = props.layout ?? 'vertical'
  const inactive = card.status !== 'available' && card.status !== 'pending_payment'
  const dedication = useMemo(() => {
    const parts: string[] = []
    if (card.recipientName) parts.push(`Para: ${card.recipientName}`)
    if (card.senderName) parts.push(`De: ${card.senderName}`)
    const head = parts.join(' · ')
    if (!card.dedication) return head
    return head ? `${head} – «${card.dedication}»` : `«${card.dedication}»`
  }, [card.recipientName, card.senderName, card.dedication])
  const overlay = useMemo(() => {
    if (card.status === 'used') return { icon: CircleCheck, text: `Usada${card.redeemedAt ? ` · ${formatDateEs(card.redeemedAt)} ${card.redeemedAt.slice(11, 16)}` : ''}` }
    if (card.status === 'expired') return { icon: Clock, text: `Caducada · ${formatDateEs(card.expiresAt)}` }
    if (card.status === 'voided') return { icon: Ban, text: 'Anulada' }
    return null
  }, [card.status, card.redeemedAt, card.expiresAt])

  return (
    <article data-ui="gc-voucher" data-status={card.status} data-layout={layout} class={`gc-voucher gc-voucher--${layout}${inactive ? ' is-inactive' : ''}`}>
      <div data-slot="info" class="gc-voucher__info">
        <div data-slot="top" class="gc-voucher__top">
          <span data-slot="eyebrow" class="gc-voucher__eyebrow">
            <Gift data-slot="eyebrow-icon" size={14} aria-hidden="true" /> Tarjeta regalo
          </span>
          <span data-slot="index" class="gc-voucher__index">
            {props.index}/{props.total}
          </span>
        </div>
        <h3 data-slot="name" class="gc-voucher__name">{card.productName}</h3>
        <ul data-slot="facts" class="gc-voucher__facts">
          <li data-slot="people">
            <Users data-slot="people-icon" size={14} aria-hidden="true" /> {card.peoplePerCard} {card.peoplePerCard === 1 ? 'persona' : 'personas'}
          </li>
          {card.menus.length ? (
            <li data-slot="menus">
              <UtensilsCrossed data-slot="menus-icon" size={14} aria-hidden="true" /> {card.menus.join(' · ')}
            </li>
          ) : null}
          {card.bookingDate ? (
            <li data-slot="booking">
              <CalendarDays data-slot="booking-icon" size={14} aria-hidden="true" /> Reserva: {formatBookingEs(card.bookingDate, card.bookingTime)}
            </li>
          ) : null}
          <li data-slot="expires">
            <Clock data-slot="expires-icon" size={14} aria-hidden="true" /> Válida hasta {formatDateEs(card.expiresAt)}
          </li>
        </ul>
        <code data-slot="code" class="gc-voucher__code">{card.code}</code>
        {dedication ? <p data-slot="dedication" class="gc-voucher__dedication">{dedication}</p> : null}
      </div>
      <div data-slot="qr" class="gc-voucher__qr">
        <QRCode src={card.qrImageUrl} value={card.qrUrl} alt={`Código QR de la tarjeta ${card.code}`} size={layout === 'horizontal' ? 140 : 170} dimmed={inactive} />
        <span data-slot="qr-caption" class="gc-voucher__qrcap">{inactive ? 'QR no válido' : 'Muestra este QR en el restaurante'}</span>
        {overlay ? (
          <span data-slot="overlay" class={`gc-voucher__stamp gc-voucher__stamp--${card.status}`}>
            <overlay.icon data-slot="overlay-icon" size={15} aria-hidden="true" /> {overlay.text}
          </span>
        ) : null}
      </div>
    </article>
  )
}
