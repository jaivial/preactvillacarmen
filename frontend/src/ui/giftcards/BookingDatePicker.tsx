import { useCallback, useMemo } from 'preact/hooks'
import { ChevronLeft, ChevronRight, CircleX, CircleCheck, RefreshCw } from 'lucide-react'
import type { AvailabilityDay, DayState, TimeSlot } from '../../lib/giftCards/types'

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const WEEKDAY_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const SELECTABLE: DayState[] = ['available', 'few', 'holiday_allowed']
const STATE_LABEL: Record<DayState, string> = {
  available: 'disponible',
  few: 'pocas plazas',
  full: 'completo',
  insufficient: 'sin plazas para tu grupo',
  closed: 'cerrado',
  holiday_blocked: 'festivo no válido',
  holiday_allowed: 'festivo habilitado',
  past: 'pasado',
  out_of_validity: 'fuera de validez',
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** Pub/CalendarDay */
function CalendarDay(props: { day: AvailabilityDay; selected: boolean; today: boolean; onSelect: (date: string) => void }) {
  const { day, onSelect } = props
  const selectable = SELECTABLE.includes(day.state)
  const handle = useCallback(() => onSelect(day.date), [onSelect, day.date])
  const n = Number(day.date.slice(8, 10))
  return (
    <button
      data-ui="pub-calendar-day"
      data-state={props.selected ? 'selected' : day.state}
      type="button"
      class={`gc-day gc-day--${day.state}${props.selected ? ' is-selected' : ''}${props.today ? ' is-today' : ''}`}
      disabled={!selectable}
      aria-pressed={props.selected}
      aria-label={`${n}, ${day.holidayName ? `${day.holidayName}, ` : ''}${STATE_LABEL[day.state]}`}
      title={day.holidayName}
      onClick={handle}
    >
      <span data-slot="num">{n}</span>
      {day.state === 'few' ? <i data-slot="dot" class="gc-day__dot" /> : null}
      {day.state === 'insufficient' ? <i data-slot="dot" class="gc-day__dot gc-day__dot--err" /> : null}
      {day.state === 'holiday_blocked' ? <CircleX data-slot="mark" className="gc-day__mark" size={13} aria-hidden="true" /> : null}
      {day.state === 'holiday_allowed' ? <CircleCheck data-slot="mark" className="gc-day__mark" size={13} aria-hidden="true" /> : null}
    </button>
  )
}

/** Pub/BookingDatePicker — Empty/Selected/Loading/Error. */
export function BookingDatePicker(props: {
  month: string
  onMonthChange: (month: string) => void
  days: AvailabilityDay[]
  slots?: Record<string, TimeSlot[]>
  selectedDate?: string
  selectedTime?: string
  onSelectDate: (date: string) => void
  onSelectTime: (time: string) => void
  loading?: boolean
  error?: string
  onRetry?: () => void
  /** Sin superficie propia: se integra en otra card a ancho completo. */
  embedded?: boolean
}) {
  const { month, onMonthChange, onSelectTime } = props
  const [y, m] = month.split('-').map(Number)
  const title = `${MONTHS[m - 1]} ${y}`
  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const leading = useMemo(() => (new Date(y, m - 1, 1).getDay() + 6) % 7, [y, m])
  const prev = useCallback(() => onMonthChange(shiftMonth(month, -1)), [onMonthChange, month])
  const next = useCallback(() => onMonthChange(shiftMonth(month, 1)), [onMonthChange, month])
  const canPrev = month > todayIso.slice(0, 7)
  const selectedDay = useMemo(() => props.days.find((d) => d.date === props.selectedDate), [props.days, props.selectedDate])
  const daySlots = useMemo(() => (props.selectedDate ? props.slots?.[props.selectedDate] ?? [] : []), [props.slots, props.selectedDate])
  const slotTitle = useMemo(() => {
    if (!props.selectedDate) return ''
    const d = new Date(`${props.selectedDate}T12:00:00`)
    const base = `Hora · ${WEEKDAY_LONG[d.getDay()]} ${props.selectedDate.slice(8, 10)}/${props.selectedDate.slice(5, 7)}`
    return selectedDay?.holidayName ? `${base} (festivo habilitado: ${selectedDay.holidayName})` : base
  }, [props.selectedDate, selectedDay])
  const state = props.error ? 'error' : props.loading ? 'loading' : props.selectedDate ? 'selected' : 'empty'

  return (
    <section
      data-ui="pub-booking-date-picker"
      data-state={state}
      class={props.embedded ? 'gc-cal gc-cal--embedded' : 'gc-panel gc-cal'}
      aria-label="Calendario de disponibilidad"
    >
      <header data-slot="nav" class="gc-cal__nav">
        <button data-slot="prev" type="button" class="gc-iconbtn" onClick={prev} disabled={!canPrev} aria-label="Mes anterior">
          <ChevronLeft data-slot="prev-icon" size={16} aria-hidden="true" />
        </button>
        <h3 data-slot="title" class="gc-cal__title" aria-live="polite">{title}</h3>
        <button data-slot="next" type="button" class="gc-iconbtn" onClick={next} aria-label="Mes siguiente">
          <ChevronRight data-slot="next-icon" size={16} aria-hidden="true" />
        </button>
      </header>
      {props.error ? (
        <div data-slot="error" class="gc-cal__error" role="alert">
          <p data-slot="error-text">{props.error}</p>
          {props.onRetry ? (
            <button data-slot="retry" type="button" class="gc-btn gc-btn--ghost" onClick={props.onRetry}>
              <RefreshCw data-slot="retry-icon" size={14} aria-hidden="true" /> Reintentar
            </button>
          ) : null}
        </div>
      ) : (
        <div data-slot="grid" class={`gc-cal__grid${props.loading ? ' is-loading' : ''}`} aria-busy={props.loading}>
          {DOW.map((d, i) => (
            <span data-slot="dow" key={`dow-${i}`} class="gc-cal__dow">{d}</span>
          ))}
          {Array.from({ length: leading }, (_, i) => (
            <span data-slot="blank" key={`b-${i}`} />
          ))}
          {props.loading && props.days.length === 0
            ? Array.from({ length: 28 }, (_, i) => <span data-slot="skeleton" key={`s-${i}`} class="gc-day gc-skel" />)
            : props.days.map((day) => (
                <CalendarDay key={day.date} day={day} today={day.date === todayIso} selected={day.date === props.selectedDate} onSelect={props.onSelectDate} />
              ))}
        </div>
      )}
      <ul data-slot="legend" class="gc-cal__legend">
        <li data-slot="legend-available"><i data-slot="swatch" class="gc-sw gc-sw--ok" />Disponible</li>
        <li data-slot="legend-few"><i data-slot="swatch" class="gc-sw gc-sw--few" />Pocas plazas</li>
        <li data-slot="legend-full"><i data-slot="swatch" class="gc-sw gc-sw--err" />Completo / sin plazas para tu grupo</li>
        <li data-slot="legend-holiday-blocked"><i data-slot="swatch" class="gc-sw gc-sw--err" />Festivo no válido</li>
        <li data-slot="legend-holiday-allowed"><i data-slot="swatch" class="gc-sw gc-sw--gold" />Festivo habilitado</li>
      </ul>
      {props.selectedDate ? (
        <div data-slot="slots" class="gc-cal__slots">
          <p data-slot="slots-title" class="gc-label">{slotTitle}</p>
          <div data-slot="slots-list" class="gc-cal__slotlist" role="radiogroup" aria-label="Hora">
            {daySlots.length === 0 ? <span data-slot="slots-empty" class="gc-hint">No hay horas para este día.</span> : null}
            {daySlots.map((s) => (
              <button
                data-slot="slot"
                key={s.time}
                type="button"
                role="radio"
                aria-checked={props.selectedTime === s.time}
                class={`gc-slot${props.selectedTime === s.time ? ' is-selected' : ''}`}
                disabled={!s.available}
                onClick={() => onSelectTime(s.time)}
              >
                {s.time}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
