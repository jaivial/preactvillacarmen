import { useMemo } from 'preact/hooks'
import { Lock, ShieldCheck, Users, LoaderCircle } from 'lucide-react'
import { formatMoney, plural } from '../../lib/giftCards/format'
import { Alert } from './Alert'

export type OrderLine = { key: string | number; name: string; quantity: number; unitCents: number }
export type OrderSummaryState = 'default' | 'disabled' | 'processing' | 'error'

/** GC/OrderSummary — resumen sticky con CTA de pago. */
export function OrderSummary(props: {
  lines: OrderLine[]
  cards: number
  people: number
  totalCents: number
  currency: string
  state: OrderSummaryState
  disabledReason?: string
  error?: string
  onPay: () => void
}) {
  const total = useMemo(() => formatMoney(props.totalCents, props.currency), [props.totalCents, props.currency])
  const rows = useMemo(
    () => props.lines.filter((l) => l.quantity > 0).map((l) => ({ ...l, sub: formatMoney(l.quantity * l.unitCents, props.currency) })),
    [props.lines, props.currency],
  )
  const busy = props.state === 'processing'
  return (
    <section data-ui="gc-order-summary" data-state={props.state} class="gc-panel gc-summary" aria-label="Tu pedido">
      <h2 data-slot="title" class="gc-panel__title">Tu pedido</h2>
      <ul data-slot="lines" class="gc-summary__lines">
        {rows.map((l) => (
          <li data-slot="line" key={l.key}>
            <span data-slot="line-name">
              {l.quantity} × {l.name}
            </span>
            <span data-slot="line-total">{l.sub}</span>
          </li>
        ))}
      </ul>
      <p data-slot="meta" class="gc-summary__meta">
        <Users data-slot="meta-icon" size={14} aria-hidden="true" /> {plural(props.cards, 'tarjeta', 'tarjetas')} · {plural(props.people, 'comensal', 'comensales')}
      </p>
      <div data-slot="total" class="gc-summary__total">
        <span data-slot="total-label">Total (IVA incl.)</span>
        <span data-slot="total-value" class="gc-summary__amount">{total}</span>
      </div>
      {props.state === 'error' && props.error ? (
        <Alert tone="error" title="No se pudo iniciar el pago">
          {props.error}
        </Alert>
      ) : null}
      {props.state === 'disabled' && props.disabledReason ? (
        <p data-slot="disabled-reason" class="gc-summary__reason">{props.disabledReason}</p>
      ) : null}
      <button
        data-slot="pay"
        data-testid="gc-pay"
        type="button"
        class="gc-btn gc-btn--primary gc-btn--block"
        disabled={props.state === 'disabled' || busy}
        aria-busy={busy}
        onClick={props.onPay}
      >
        {busy ? <LoaderCircle data-slot="pay-spinner" className="gc-spin" size={16} aria-hidden="true" /> : <Lock data-slot="pay-icon" size={16} aria-hidden="true" />}
        {busy ? 'Redirigiendo a Stripe…' : `Pagar ${total}`}
      </button>
      <p data-slot="secure" class="gc-summary__secure">
        <ShieldCheck data-slot="secure-icon" size={14} aria-hidden="true" /> Pago seguro con Stripe · Tarjeta, Apple Pay, Google Pay
      </p>
    </section>
  )
}
