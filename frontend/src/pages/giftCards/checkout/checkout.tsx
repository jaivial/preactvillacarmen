import { useCallback, useEffect, useMemo, useState } from 'preact/hooks'
import { Link } from 'wouter-preact'
import { ArrowLeft, Lock } from 'lucide-react'
import { useGiftCatalog } from '../../../lib/giftCards/useCatalog'
import { useGiftCart } from '../../../lib/giftCards/useCart'
import { formatBookingEs, formatMoney, plural, resolveDateMode } from '../../../lib/giftCards/format'
import { postCheckout } from '../../../lib/giftCards/api'
import {
  Alert,
  BookingDatePicker,
  BuyerForm,
  DateModeField,
  EMPTY_BUYER,
  OrderSummary,
  validateBuyer,
  type BuyerFormErrors,
  type BuyerFormValue,
  type OrderLine,
  type OrderSummaryState,
} from '../../../ui/giftcards'
import { GiftCardsGuard } from '../shared/GiftCardsGuard'
import { usePageHead } from '../shared/hooks/usePageHead'
import { CartEditor } from './functionalComponents/CartEditor/CartEditor'
import { useAvailability } from './hooks/useAvailability'
import { buildCheckoutPayload } from './lib/buildPayload'

const STEPS = ['Tarjetas', 'Fecha', 'Datos', 'Pago']
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function CheckoutContent() {
  const { data } = useGiftCatalog()
  const products = useMemo(() => data?.products ?? [], [data])
  const { lines, detailed, setQuantity, totals } = useGiftCart(products)
  usePageHead(useMemo(() => ({ title: 'Finalizar compra · Tarjetas regalo', robots: 'noindex' }), []))

  const selectedProducts = useMemo(() => detailed.map((d) => d.product), [detailed])
  const productIds = useMemo(() => selectedProducts.map((p) => p.id), [selectedProducts])
  const dateMode = useMemo(() => resolveDateMode(selectedProducts), [selectedProducts])
  const [wantsDate, setWantsDate] = useState(false)
  const dateEnabled = dateMode === 'required' || (dateMode === 'optional' && wantsDate)
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [booking, setBooking] = useState<{ date?: string; time?: string }>({})
  const avail = useAvailability(dateEnabled, month, totals.people, productIds)

  // Si cambia el nº de comensales, la fecha elegida puede dejar de ser válida.
  useEffect(() => setBooking({}), [totals.people])

  const [buyer, setBuyer] = useState<BuyerFormValue>(EMPTY_BUYER)
  const [errors, setErrors] = useState<BuyerFormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [payState, setPayState] = useState<'idle' | 'processing' | 'error'>('idle')
  const [payError, setPayError] = useState('')
  const [infoOpen, setInfoOpen] = useState(true)

  const onBuyer = useCallback(
    (next: BuyerFormValue) => {
      setBuyer(next)
      if (submitted) setErrors(validateBuyer(next))
    },
    [submitted],
  )
  const onSelectDate = useCallback((date: string) => setBooking({ date }), [])
  const onSelectTime = useCallback((time: string) => {
    setBooking((b) => ({ ...b, time }))
  }, [])
  const onToggleDate = useCallback((v: boolean) => {
    setWantsDate(v)
    if (!v) setBooking({})
  }, [])
  const openPicker = useCallback(() => {
    const el = document.querySelector<HTMLElement>('[data-ui="pub-booking-date-picker"]')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el?.querySelector<HTMLButtonElement>('[data-slot="slot"][aria-checked="true"], [data-ui="pub-calendar-day"][aria-pressed="true"]')?.focus({ preventScroll: true })
  }, [])

  const bookingComplete = !!(booking.date && booking.time)
  const bookingSummary = useMemo(
    () =>
      booking.date
        ? `${capitalize(formatBookingEs(booking.date, booking.time))} · ${booking.time ? plural(totals.people, 'persona', 'personas') : 'elige la hora'}`
        : undefined,
    [booking.date, booking.time, totals.people],
  )
  const disabledReason = useMemo(() => {
    if (totals.cards === 0) return 'Añade al menos una tarjeta.'
    if (dateMode === 'required' && !bookingComplete) return 'Elige día y hora de la reserva.'
    if (dateEnabled && booking.date && !booking.time) return 'Elige la hora de la reserva.'
    return ''
  }, [totals.cards, dateMode, bookingComplete, dateEnabled, booking.date, booking.time])

  const summaryState: OrderSummaryState = payState === 'processing' ? 'processing' : payState === 'error' ? 'error' : disabledReason ? 'disabled' : 'default'
  const orderLines = useMemo<OrderLine[]>(
    () => detailed.map(({ line, product }) => ({ key: product.id, name: product.name, quantity: line.quantity, unitCents: product.priceCents })),
    [detailed],
  )
  const totalLabel = useMemo(() => formatMoney(totals.totalCents), [totals.totalCents])
  const stepsDone = useMemo(() => [totals.cards > 0, !dateEnabled || bookingComplete, Object.keys(validateBuyer(buyer)).length === 0, false], [totals.cards, dateEnabled, bookingComplete, buyer])

  const onPay = useCallback(async () => {
    setSubmitted(true)
    const errs = validateBuyer(buyer)
    setErrors(errs)
    if (Object.keys(errs).length || disabledReason) {
      const form = document.querySelector<HTMLElement>('[data-ui="gc-buyer-form"]')
      form?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      // a11y: focus the first invalid field once the errors render.
      window.requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: true }))
      return
    }
    setPayState('processing')
    try {
      const res = await postCheckout(buildCheckoutPayload(lines, buyer, dateEnabled ? booking : null))
      window.location.assign(res.checkoutUrl)
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Inténtalo de nuevo en unos segundos.')
      setPayState('error')
    }
  }, [buyer, disabledReason, lines, dateEnabled, booking])

  if (totals.cards === 0 && products.length) {
    return (
      <div data-ui="gc-checkout-page" data-state="empty" class="gc-page">
        <div data-slot="wrap" class="gc-wrap">
          <Alert tone="info" title="No has elegido ninguna tarjeta">
            <Link data-slot="back" href="/tarjetas-regalo" className="gc-textlink">Volver a tarjetas</Link>
          </Alert>
        </div>
      </div>
    )
  }

  return (
    <div data-ui="gc-checkout-page" class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        <Link data-slot="back" href="/tarjetas-regalo" className="gc-back">
          <ArrowLeft data-slot="back-icon" size={14} aria-hidden="true" /> Volver a tarjetas
        </Link>
        <h1 data-slot="title" class="gc-h1">Finalizar compra</h1>
        <ol data-slot="steps" class="gc-steps" aria-label="Pasos">
          {STEPS.map((s, i) => (
            <li data-slot="step" key={s} class={stepsDone[i] ? 'is-done' : ''}>
              {i + 1} {s}
            </li>
          ))}
        </ol>

        <div data-slot="layout" class="gc-checkout">
          <div data-slot="main" class="gc-checkout__main">
            <CartEditor detailed={detailed} people={totals.people} onQuantity={setQuantity} />
            <DateModeField mode={dateMode} enabled={wantsDate} onToggle={onToggleDate} summary={bookingSummary} onChangeRequest={booking.date ? openPicker : undefined}>
              {dateEnabled ? (
                <BookingDatePicker
                  embedded
                month={month}
                onMonthChange={setMonth}
                days={avail.data?.days ?? []}
                slots={avail.data?.slots}
                selectedDate={booking.date}
                selectedTime={booking.time}
                onSelectDate={onSelectDate}
                onSelectTime={onSelectTime}
                loading={avail.loading}
                error={avail.error ?? undefined}
                onRetry={avail.retry}
              />
              ) : null}
            </DateModeField>
            <BuyerForm value={buyer} errors={errors} onChange={onBuyer} />
          </div>
          <aside data-slot="side" class="gc-checkout__side">
            <OrderSummary
              lines={orderLines}
              cards={totals.cards}
              people={totals.people}
              totalCents={totals.totalCents}
              currency="EUR"
              state={summaryState}
              disabledReason={disabledReason}
              error={payError}
              onPay={onPay}
            />
            {infoOpen ? (
              <Alert tone="info" title="Información" onClose={() => setInfoOpen(false)}>
                Las tarjetas regalo no son canjeables por dinero ni acumulables.
              </Alert>
            ) : null}
          </aside>
        </div>

        <div data-slot="paybar" class="gc-paybar">
          <div data-slot="paybar-info">
            <strong data-slot="paybar-total">{totalLabel}</strong>
            <small data-slot="paybar-meta">
              {plural(totals.cards, 'tarjeta', 'tarjetas')} · {totals.people} pers.
            </small>
          </div>
          <button data-slot="paybar-pay" type="button" class="gc-btn gc-btn--primary" disabled={summaryState === 'disabled' || summaryState === 'processing'} onClick={onPay}>
            <Lock data-slot="paybar-icon" size={14} aria-hidden="true" /> Pagar {totalLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function GiftCardsCheckoutPage() {
  return (
    <GiftCardsGuard>
      <CheckoutContent />
    </GiftCardsGuard>
  )
}
