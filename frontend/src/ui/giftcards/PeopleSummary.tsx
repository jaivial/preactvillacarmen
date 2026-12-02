import { useMemo } from 'preact/hooks'
import { Users } from 'lucide-react'

export type PeopleLine = { key: string | number; name: string; quantity: number; peoplePerCard: number }

/** GC/PeopleSummary — Un tipo / Mixto / Supera aforo. */
export function PeopleSummary(props: { lines: PeopleLine[]; people: number; maxPeople?: number }) {
  const over = props.maxPeople != null && props.people > props.maxPeople
  const rows = useMemo(() => props.lines.filter((l) => l.quantity > 0), [props.lines])
  return (
    <div data-ui="gc-people-summary" data-variant={over ? 'over' : rows.length > 1 ? 'mixed' : 'single'} class={`gc-people${over ? ' is-over' : ''}`}>
      <ul data-slot="rows" class="gc-people__rows">
        {rows.map((l) => (
          <li data-slot="row" key={l.key} class="gc-people__row">
            <span data-slot="row-name">
              {l.quantity} × {l.name}
            </span>
            <span data-slot="row-people" class="gc-people__mult">
              × {l.peoplePerCard} pers. <b data-slot="row-total">{l.quantity * l.peoplePerCard}</b>
            </span>
          </li>
        ))}
      </ul>
      <div data-slot="total" class="gc-people__total">
        <span data-slot="total-label">
          <Users data-slot="total-icon" size={18} aria-hidden="true" /> Total comensales
        </span>
        <span data-slot="total-value" class="gc-people__value">
          {props.people} {props.people === 1 ? 'persona' : 'personas'}
        </span>
      </div>
      <p data-slot="note" class="gc-people__note">
        {over
          ? `Tu grupo supera el aforo máximo por reserva (${props.maxPeople}). Podrás canjear las tarjetas en visitas distintas.`
          : 'Cada tarjeta tiene su propio QR. Podéis canjearlas el mismo día o en visitas distintas.'}
      </p>
    </div>
  )
}
