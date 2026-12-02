import { useMemo } from 'preact/hooks'
import { Check, FileText, LoaderCircle, Mail, MessageCircle, X } from 'lucide-react'
import type { Delivery } from '../../../../../lib/giftCards/types'

const CHANNEL = { email: { icon: Mail, label: 'Email' }, whatsapp: { icon: MessageCircle, label: 'WhatsApp' } } as const

/** Estado real de los envíos (GET /orders/{sessionId} → deliveries) + recibo PDF. */
export function DeliveryPills(props: { deliveries: Delivery[]; receiptReady: boolean }) {
  const items = useMemo(
    () =>
      props.deliveries.map((d) => {
        const ok = d.status === 'sent' || d.status === 'read'
        const failed = d.status === 'failed'
        return { ...d, ok, failed, text: `${CHANNEL[d.channel].label} ${ok ? 'enviado' : failed ? 'no enviado' : 'enviando…'}` }
      }),
    [props.deliveries],
  )
  return (
    <ul data-ui="gc-delivery-pills" class="gc-sendpills" aria-label="Envíos">
      {items.map((d) => {
        const Icon = CHANNEL[d.channel].icon
        return (
          <li data-slot="pill" data-channel={d.channel} data-status={d.status} key={d.channel} class={`gc-sendpill${d.failed ? ' is-failed' : ''}`}>
            <Icon data-slot="pill-icon" size={14} aria-hidden="true" /> {d.text}{' '}
            {d.ok ? <Check data-slot="pill-state" size={14} aria-hidden="true" /> : d.failed ? <X data-slot="pill-state" size={14} aria-hidden="true" /> : <LoaderCircle data-slot="pill-state" className="gc-spin" size={14} aria-hidden="true" />}
          </li>
        )
      })}
      {props.receiptReady ? (
        <li data-slot="pill" data-channel="pdf" class="gc-sendpill">
          <FileText data-slot="pill-icon" size={14} aria-hidden="true" /> Recibo PDF <Check data-slot="pill-state" size={14} aria-hidden="true" />
        </li>
      ) : null}
    </ul>
  )
}
