import { useEffect, useMemo, useState } from 'preact/hooks'
import { useLocation } from 'wouter-preact'
import { QrCode } from 'lucide-react'
import { fetchMyCards } from '../../../lib/giftCards/api'
import type { GiftCard } from '../../../lib/giftCards/types'
import { StatusScreen, Voucher } from '../../../ui/giftcards'
import { usePageHead } from '../shared/hooks/usePageHead'
import { readPurchaseTokens } from '../shared/lib/tokenStore'
import { RecoverForm } from '../myCards/functionalComponents/RecoverForm/RecoverForm'
import '../../../ui/giftcards'
import '../shared/styles/pages.css'

/**
 * /gc/v/:qrToken — destino del QR impreso.
 * El contrato no expone lookup público por qrToken: si este dispositivo abrió antes el enlace de la compra
 * (token recordado), buscamos la tarjeta y la mostramos / redirigimos a "Mis tarjetas". Si no, pantalla informativa.
 */
export function GiftCardQrPage(props: { params: { qrToken: string } }) {
  const qrToken = props.params.qrToken
  const [, navigate] = useLocation()
  const [card, setCard] = useState<{ card: GiftCard; token: string } | null>(null)
  const [done, setDone] = useState(false)
  usePageHead(useMemo(() => ({ title: 'Tarjeta regalo · Alquería Villa Carmen', robots: 'noindex, nofollow' }), []))

  useEffect(() => {
    let alive = true
    ;(async () => {
      for (const token of readPurchaseTokens()) {
        try {
          const res = await fetchMyCards(token)
          const found = res.cards.find((c) => c.qrUrl.endsWith(`/gc/v/${qrToken}`))
          if (found && alive) {
            if (res.cards.length > 1) navigate(`/tarjetas-regalo/t/${token}`, { replace: true })
            else setCard({ card: found, token })
            return
          }
        } catch {
          /* token caducado: ignorar */
        }
      }
      if (alive) setDone(true)
    })()
    return () => {
      alive = false
    }
  }, [qrToken, navigate])

  return (
    <div data-ui="gc-qr-page" data-state={card ? 'card' : done ? 'unknown' : 'loading'} class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        {card ? (
          <StatusScreen tone="success" icon={<QrCode data-slot="icon-svg" size={28} />} title="Tu tarjeta regalo" text="Enseña este QR en el restaurante para canjearla.">
            <div data-slot="voucher" class="gc-vouchers" style={{ gridTemplateColumns: 'minmax(0, 320px)' }}>
              <Voucher card={card.card} index={1} total={1} />
            </div>
          </StatusScreen>
        ) : done ? (
          <StatusScreen
            tone="neutral"
            icon={<QrCode data-slot="icon-svg" size={28} />}
            title="Tarjeta regalo Villa Carmen"
            text="Este código QR es una tarjeta regalo. Enséñalo en el restaurante para canjearla. Si eres quien la compró, recupera el acceso a tus tarjetas con tu email."
          >
            <RecoverForm />
          </StatusScreen>
        ) : null}
      </div>
    </div>
  )
}
