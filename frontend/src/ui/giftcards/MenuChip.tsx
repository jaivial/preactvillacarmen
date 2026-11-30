import { UtensilsCrossed } from 'lucide-react'

/** GC/MenuChip — chip de menú incluido. */
export function MenuChip(props: { name: string; active?: boolean }) {
  return (
    <span data-ui="gc-menu-chip" data-state={props.active ? 'active' : 'default'} class={`gc-chip${props.active ? ' is-active' : ''}`}>
      <UtensilsCrossed data-slot="icon" size={12} aria-hidden="true" />
      <span data-slot="label">{props.name}</span>
    </span>
  )
}
