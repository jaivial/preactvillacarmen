import { useMemo } from 'preact/hooks'
import { CircleCheck, Check, Clock, Ban, Hourglass } from 'lucide-react'
import type { GiftCardStatus } from '../../lib/giftCards/types'

const LABELS: Record<GiftCardStatus, string> = {
  available: 'Disponible',
  used: 'Usada',
  expired: 'Caducada',
  voided: 'Anulada',
  pending_payment: 'Pago pendiente',
}

const ICONS = { available: CircleCheck, used: Check, expired: Clock, voided: Ban, pending_payment: Hourglass }

/** GC/StatusPill — pill de estado de una tarjeta. `label` permite sobrescribir el texto (p.ej. "4 disponibles"). */
export function StatusPill(props: { status: GiftCardStatus; label?: string; className?: string }) {
  const Icon = ICONS[props.status]
  const text = useMemo(() => props.label ?? LABELS[props.status], [props.label, props.status])
  return (
    <span data-ui="gc-status-pill" data-status={props.status} class={`gc-pill gc-pill--${props.status} ${props.className || ''}`}>
      <Icon data-slot="icon" size={13} strokeWidth={2.2} aria-hidden="true" />
      <span data-slot="label">{text}</span>
    </span>
  )
}
