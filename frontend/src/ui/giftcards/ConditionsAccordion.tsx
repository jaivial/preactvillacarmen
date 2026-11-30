import { useCallback, useId, useState } from 'preact/hooks'
import { ChevronDown, FileText } from 'lucide-react'

/** Pub/ConditionsAccordion — Collapsed/Expanded. */
export function ConditionsAccordion(props: { items: string[]; title?: string; defaultOpen?: boolean; id?: string }) {
  const [open, setOpen] = useState(!!props.defaultOpen)
  const panelId = useId()
  const toggle = useCallback(() => setOpen((v) => !v), [])
  return (
    <section data-ui="pub-conditions-accordion" data-state={open ? 'expanded' : 'collapsed'} class={`gc-acc${open ? ' is-open' : ''}`} id={props.id}>
      <button data-slot="trigger" type="button" class="gc-acc__trigger" aria-expanded={open} aria-controls={panelId} onClick={toggle}>
        <FileText data-slot="icon" size={18} aria-hidden="true" />
        <span data-slot="title" class="gc-acc__title">{props.title ?? 'Condiciones de uso'}</span>
        <ChevronDown data-slot="chevron" className="gc-acc__chevron" size={18} aria-hidden="true" />
      </button>
      <div data-slot="panel" id={panelId} class="gc-acc__panel" hidden={!open}>
        <ul data-slot="list" class="gc-acc__list">
          {props.items.map((item, i) => (
            <li data-slot="item" data-index={i} key={i}>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
