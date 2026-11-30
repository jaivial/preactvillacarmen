import { useEffect, useMemo, useState } from 'preact/hooks'
import { QrCode } from 'lucide-react'
import { fetchQrCard } from '../../../lib/giftCards/api'
import type { GiftCard } from '../../../lib/giftCards/types'
import { StatusPill, StatusScreen, Voucher } from '../../../ui/giftcards'
import { usePageHead } from '../shared/hooks/usePageHead'
import { InvalidLink } from '../myCards/functionalComponents/InvalidLink/InvalidLink'
import '../../../ui/giftcards'
import '../shared/styles/pages.css'

const SUBTITLE: Record<GiftCard['status'], string> = {
  available: 'Enseña este QR en el restaurante para canjearla.',
  used: 'Esta tarjeta ya se ha canjeado.',
  expired: 'Esta tarjeta ha caducado.',
  voided: 'Esta tarjeta ha sido anulada.',
  pending_payment: 'El pago de esta tarjeta aún no se ha confirmado.',
}

/** /gc/v/:qrToken — destino del QR impreso (GET /api/gift-cards/qr/{qrToken}). */
export function GiftCardQrPage(props: { params: { qrToken: string } }) {
  const qrToken = props.params.qrToken
  const [card, setCard] = useState<GiftCard | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'invalid' | 'offline'>('loading')
  usePageHead(useMemo(() => ({ title: 'Tarjeta regalo · Alquería Villa Carmen', robots: 'noindex, nofollow' }), []))

  useEffect(() => {
    let alive = true
    setState('loading')
    fetchQrCard(qrToken)
      .then((res) => {
        if (!alive) return
        if (res.purchaseToken) {
          window.location.replace('/tarjetas-regalo/t/' + res.purchaseToken)
          return
        }
        setCard(res.card)
        setState('ready')
      })
      .catch((err: unknown) => {
        if (!alive) return
        const msg = err instanceof Error ? err.message : ''
        setState(/HTTP 4\d\d|no encontrad|not found|válid/i.test(msg) ? 'invalid' : 'offline')
      })
    return () => {
      alive = false
    }
  }, [qrToken])

  return (
    <div data-ui="gc-qr-page" data-state={state} class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        {state === 'ready' && card ? (
          <StatusScreen tone={card.status === 'available' ? 'success' : 'neutral'} icon={<QrCode data-slot="icon-svg" size={28} />} title="Tu tarjeta regalo" text={SUBTITLE[card.status]}>
            <StatusPill status={card.status} />
            <div data-slot="voucher" class="gc-vouchers gc-vouchers--single">
              <Voucher card={card} index={1} total={1} />
            </div>
          </StatusScreen>
        ) : state === 'invalid' || state === 'offline' ? (
          <InvalidLink
            offline={state === 'offline'}
            title={state === 'invalid' ? 'Tarjeta no encontrada' : undefined}
            text={state === 'invalid' ? 'Este código QR no corresponde a ninguna tarjeta regalo. Si la compraste tú, recupera el acceso con tu email.' : undefined}
          />
        ) : null}
      </div>
    </div>
  )
}
