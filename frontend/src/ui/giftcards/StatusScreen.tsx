import type { ComponentChildren } from 'preact'

/** Pantalla de estado centrada (P3/P3b/P3c/P4b): icono circular + título + texto + acciones. */
export function StatusScreen(props: {
  tone: 'success' | 'pending' | 'error' | 'neutral'
  icon: ComponentChildren
  title: ComponentChildren
  text?: ComponentChildren
  children?: ComponentChildren
}) {
  return (
    <section data-ui="gc-status-screen" data-tone={props.tone} class="gc-status">
      <div data-slot="icon" class={`gc-status__icon gc-status__icon--${props.tone}`} aria-hidden="true">
        {props.icon}
      </div>
      <h1 data-slot="title" class="gc-h1 gc-status__title">{props.title}</h1>
      {props.text ? <p data-slot="text" class="gc-status__text">{props.text}</p> : null}
      {props.children ? <div data-slot="actions" class="gc-status__body">{props.children}</div> : null}
    </section>
  )
}
