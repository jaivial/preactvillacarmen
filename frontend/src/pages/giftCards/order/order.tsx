import { useCallback, useEffect, useMemo, useState } from 'preact/hooks'
import { Link, useLocation } from 'wouter-preact'
import { ArrowLeft, Check, CircleCheck, CircleX, Download, FileText, LoaderCircle, Mail, MessageCircle, RefreshCw, Ticket } from 'lucide-react'
import { fetchMyCards } from '../../../lib/giftCards/api'
import { saveCart } from '../../../lib/giftCards/cart'
import { formatMoney } from '../../../lib/giftCards/format'
import type { MyCardsResponse } from '../../../lib/giftCards/types'
import { StatusScreen, Voucher } from '../../../ui/giftcards'
import { usePageHead } from '../shared/hooks/usePageHead'
import { rememberPurchaseToken } from '../shared/lib/tokenStore'
import { useOrderPolling } from './hooks/useOrderPolling'
import '../../../ui/giftcards'
import '../shared/styles/pages.css'

function Paid(props: { token: string }) {
  const [data, setData] = useState<MyCardsResponse | null>(null)
  useEffect(() => {
    rememberPurchaseToken(props.token)
    fetchMyCards(props.token).then(setData).catch(() => setData(null))
  }, [props.token])
  const cards = useMemo(() => data?.cards.slice(0, 3) ?? [], [data])
  const total = useMemo(() => (data ? formatMoney(data.order.totalCents, data.order.currency) : ''), [data])
  const name = data?.order.buyerName?.split(' ')[0]
  const count = data?.cards.length ?? 0
  return (
    <StatusScreen
      tone="success"
      icon={<CircleCheck data-slot="icon-svg" size={30} />}
      title={name ? `¡Gracias, ${name}!` : '¡Gracias!'}
      text={data ? `Pago confirmado (${total}). Hemos enviado ${count} ${count === 1 ? 'tarjeta regalo' : 'tarjetas regalo'} a tu email y WhatsApp.` : 'Pago confirmado. Te hemos enviado las tarjetas por email y WhatsApp.'}
    >
      <ul data-slot="sent" class="gc-sendpills" aria-label="Envíos">
        <li data-slot="sent-email" class="gc-sendpill"><Mail data-slot="sent-email-icon" size={14} aria-hidden="true" /> Email enviado <Check data-slot="ok" size={14} aria-hidden="true" /></li>
        <li data-slot="sent-wa" class="gc-sendpill"><MessageCircle data-slot="sent-wa-icon" size={14} aria-hidden="true" /> WhatsApp enviado <Check data-slot="ok" size={14} aria-hidden="true" /></li>
        <li data-slot="sent-pdf" class="gc-sendpill"><FileText data-slot="sent-pdf-icon" size={14} aria-hidden="true" /> Recibo PDF <Check data-slot="ok" size={14} aria-hidden="true" /></li>
      </ul>
      <div data-slot="ctas" class="gc-actions">
        <Link data-slot="mine" href={`/tarjetas-regalo/t/${props.token}`} className="gc-btn gc-btn--primary">
          Ver mis tarjetas <Ticket data-slot="mine-icon" size={16} aria-hidden="true" />
        </Link>
        <Link data-slot="pdf" href={`/tarjetas-regalo/t/${props.token}`} className="gc-btn">
          Descargar recibo PDF <Download data-slot="pdf-icon" size={16} aria-hidden="true" />
        </Link>
      </div>
      {cards.length ? (
        <div data-slot="vouchers" class="gc-vouchers">
          {cards.map((c, i) => (
            <Voucher key={c.id} card={c} index={i + 1} total={count} />
          ))}
        </div>
      ) : null}
      <p data-slot="note" class="gc-small">¿No te ha llegado? Revisa spam o reenvía desde el enlace de tus tarjetas. Guarda este enlace: es tu acceso a las tarjetas.</p>
    </StatusScreen>
  )
}

function Failed() {
  const [, navigate] = useLocation()
  const retry = useCallback(() => navigate('/tarjetas-regalo/checkout'), [navigate])
  return (
    <StatusScreen
      tone="error"
      icon={<CircleX data-slot="icon-svg" size={30} />}
      title="El pago no se ha completado"
      text="Has cancelado el pago o el banco lo ha rechazado. No se ha realizado ningún cargo y tu selección sigue guardada."
    >
      <div data-slot="ctas" class="gc-actions">
        <button data-slot="retry" type="button" class="gc-btn gc-btn--primary" onClick={retry}>
          Reintentar pago <RefreshCw data-slot="retry-icon" size={16} aria-hidden="true" />
        </button>
        <Link data-slot="back" href="/tarjetas-regalo" className="gc-btn gc-btn--link">
          Volver a tarjetas <ArrowLeft data-slot="back-icon" size={16} aria-hidden="true" />
        </Link>
      </div>
    </StatusScreen>
  )
}

function Pending(props: { timedOut: boolean }) {
  return (
    <StatusScreen
      tone="pending"
      icon={<LoaderCircle data-slot="icon-svg" className={props.timedOut ? '' : 'gc-spin'} size={30} />}
      title={props.timedOut ? 'Seguimos confirmando tu pago' : 'Confirmando tu pago…'}
      text={
        props.timedOut
          ? 'Está tardando más de lo normal. En cuanto Stripe lo confirme recibirás las tarjetas por email y WhatsApp; no hace falta que pagues de nuevo.'
          : 'Stripe aún no ha confirmado el pago. Esta página se actualiza sola; no cierres la ventana. Si tarda, revisarás el email en unos minutos.'
      }
    >
      {props.timedOut ? null : (
        <span data-slot="updating" class="gc-btn" aria-live="polite" aria-busy="true">
          Actualizando… <LoaderCircle data-slot="updating-icon" className="gc-spin" size={14} aria-hidden="true" />
        </span>
      )}
    </StatusScreen>
  )
}

export function GiftCardsOrderPage(props: { params: { sessionId: string } }) {
  const sessionId = props.params.sessionId
  const cancelled = useMemo(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('cancelled') === '1', [])
  const poll = useOrderPolling(cancelled ? '' : sessionId)
  usePageHead(useMemo(() => ({ title: 'Tu pedido · Tarjetas regalo', robots: 'noindex, nofollow' }), []))
  useEffect(() => {
    if (poll.status === 'paid') saveCart([])
  }, [poll.status])

  let body
  if (cancelled || poll.status === 'failed' || poll.status === 'error') body = <Failed />
  else if ((poll.status === 'paid' || poll.status === 'refunded' || poll.status === 'partially_refunded') && poll.purchaseToken) body = <Paid token={poll.purchaseToken} />
  else body = <Pending timedOut={poll.status === 'timeout'} />

  return (
    <div data-ui="gc-order-page" data-status={cancelled ? 'cancelled' : poll.status} class="gc-page">
      <div data-slot="wrap" class="gc-wrap">{body}</div>
    </div>
  )
}
