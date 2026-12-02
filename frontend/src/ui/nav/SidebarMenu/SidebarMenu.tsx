import type { ComponentChildren, RefObject } from 'preact'
import { useRef } from 'preact/hooks'
import { X } from 'lucide-react'
import { SidebarOverlay } from '../SidebarOverlay/SidebarOverlay'
import { useSidebarDialog } from './hooks/useSidebarDialog'
import '../sidebar.css'

export type SidebarMenuProps = {
  id: string
  open: boolean
  onClose: () => void
  /** Nombre accesible del diálogo (título visualmente oculto). */
  title: string
  closeLabel: string
  brand?: ComponentChildren
  footer?: ComponentChildren
  children: ComponentChildren
  returnFocusRef?: RefObject<HTMLElement>
}

/**
 * Pub/SidebarMenu (Figma 51:1082): panel 100dvh desde la izquierda.
 * Anchos: ≥1024 → 440px · 600–1023 → min(70vw, 560px) · <600 → 100vw.
 */
export function SidebarMenu(props: SidebarMenuProps) {
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useSidebarDialog(props.open, props.onClose, panelRef, closeRef, props.returnFocusRef)
  const titleId = `${props.id}-title`

  return (
    <div class="vcSidebar" data-ui="sidebar-menu" data-testid={`${props.id}-root`} data-state={props.open ? 'open' : 'closed'}>
      <SidebarOverlay open={props.open} onClose={props.onClose} testId={`${props.id}-overlay`} />
      <aside
        id={props.id}
        ref={panelRef}
        class="vcSidebar__panel"
        data-slot="panel"
        data-testid={`${props.id}-panel`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={props.open ? undefined : 'true'}
        inert={!props.open}
      >
        <h2 id={titleId} class="vcSidebar__srTitle" data-slot="title" data-testid={`${props.id}-title`}>{props.title}</h2>
        <div class="vcSidebar__head" data-slot="head" data-testid={`${props.id}-head`}>
          <div class="vcSidebar__brand" data-slot="brand" data-testid={`${props.id}-brand`}>{props.brand}</div>
          <button
            ref={closeRef}
            type="button"
            class="vcSidebar__close"
            data-slot="close"
            data-testid={`${props.id}-close`}
            aria-label={props.closeLabel}
            onClick={props.onClose}
          >
            <X size={20} aria-hidden="true" data-slot="close-icon" data-testid={`${props.id}-close-icon`} />
          </button>
        </div>
        <div class="vcSidebar__body" data-slot="body" data-testid={`${props.id}-body`}>{props.children}</div>
        {props.footer ? <div class="vcSidebar__foot" data-slot="foot" data-testid={`${props.id}-foot`}>{props.footer}</div> : null}
      </aside>
    </div>
  )
}

export function SidebarEyebrow(props: { children: ComponentChildren; testId: string }) {
  return <p class="vcSidebar__eyebrow" data-slot="eyebrow" data-testid={props.testId}>{props.children}</p>
}
