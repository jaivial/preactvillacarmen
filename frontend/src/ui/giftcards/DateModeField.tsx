import type { ComponentChildren, JSX } from 'preact'
import { useCallback, useId } from 'preact/hooks'
import { CalendarDays } from 'lucide-react'
import type { DateMode } from '../../lib/giftCards/format'

/** GC/DateModeField — Opcional / Opcional·elegida / Obligatoria / No permitida. */
export function DateModeField(props: {
  mode: DateMode
  enabled: boolean
  onToggle: (enabled: boolean) => void
  summary?: string
  onChangeRequest?: () => void
  /** Contenido embebido (p.ej. Pub/BookingDatePicker) dentro de la card. */
  children?: ComponentChildren
}) {
  const { onToggle } = props
  const toggleId = useId()
  const handle = useCallback((ev: JSX.TargetedEvent<HTMLInputElement>) => onToggle(ev.currentTarget.checked), [onToggle])
  const tag = props.mode === 'required' ? 'Obligatoria' : props.mode === 'optional' ? 'Opcional' : 'No disponible'
  return (
    <section data-ui="gc-date-mode-field" data-mode={props.mode} class="gc-panel gc-datemode">
      <header data-slot="head" class="gc-datemode__head">
        <span data-slot="title" class="gc-datemode__title">
          <CalendarDays data-slot="icon" size={18} aria-hidden="true" /> Fecha de la reserva
        </span>
        <span data-slot="tag" class={`gc-datemode__tag${props.mode === 'required' ? ' is-required' : ''}`}>{tag}</span>
      </header>
      {props.mode === 'none' ? (
        <p data-slot="none" class="gc-hint">Estas tarjetas no permiten elegir fecha al comprar: se reserva después llamando al restaurante.</p>
      ) : null}
      {props.mode === 'optional' ? (
        <div data-slot="toggle" class="gc-check">
          <input data-slot="toggle-input" id={toggleId} type="checkbox" checked={props.enabled} onChange={handle} />
          <label data-slot="toggle-label" for={toggleId}>
            Quiero elegir ya el día de la reserva
          </label>
        </div>
      ) : null}
      {props.mode === 'required' && !props.summary ? (
        <p data-slot="required" class="gc-hint">Debes elegir día y hora para continuar.</p>
      ) : null}
      {props.summary ? (
        <div data-slot="summary" class="gc-datemode__summary">
          <span data-slot="summary-text">{props.summary}</span>
          {props.onChangeRequest ? (
            <button data-slot="change" type="button" class="gc-textlink" onClick={props.onChangeRequest}>
              Cambiar
            </button>
          ) : null}
        </div>
      ) : null}
      {props.children ? (
        <div data-slot="body" class="gc-datemode__body">
          {props.children}
        </div>
      ) : null}
    </section>
  )
}
