import type { ComponentChildren } from 'preact'
import { Info, CircleCheck, TriangleAlert, CircleX, X } from 'lucide-react'

export type AlertTone = 'info' | 'success' | 'warning' | 'error'
const ICONS = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleX }

/** Pub/Alert — aviso con tono, título opcional y cierre opcional. */
export function Alert(props: {
  tone: AlertTone
  title?: ComponentChildren
  children?: ComponentChildren
  onClose?: () => void
  className?: string
}) {
  const Icon = ICONS[props.tone]
  return (
    <div
      data-ui="pub-alert"
      data-tone={props.tone}
      class={`gc-alert gc-alert--${props.tone} ${props.className || ''}`}
      role={props.tone === 'error' ? 'alert' : 'status'}
    >
      <Icon data-slot="icon" className="gc-alert__icon" size={18} aria-hidden="true" />
      <div data-slot="body" class="gc-alert__body">
        {props.title ? <strong data-slot="title" class="gc-alert__title">{props.title}</strong> : null}
        {props.children ? <div data-slot="text" class="gc-alert__text">{props.children}</div> : null}
      </div>
      {props.onClose ? (
        <button data-slot="close" type="button" class="gc-alert__close" aria-label="Cerrar aviso" onClick={props.onClose}>
          <X data-slot="close-icon" size={16} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
