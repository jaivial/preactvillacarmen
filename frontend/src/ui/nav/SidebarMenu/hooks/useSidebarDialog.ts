import { useEffect, useRef } from 'preact/hooks'
import type { RefObject } from 'preact'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
const BODY_LOCK_CLASS = 'vc-overflow-hidden'

/**
 * Comportamiento de diálogo modal del sidebar: foco inicial en Cerrar, focus trap,
 * Esc cierra, bloqueo de scroll del body y devolución del foco al disparador.
 * Coordination id: public_sidebar_menu_v1
 */
export function useSidebarDialog(
  open: boolean,
  onClose: () => void,
  panelRef: RefObject<HTMLElement>,
  initialFocusRef: RefObject<HTMLElement>,
  returnFocusRef?: RefObject<HTMLElement>,
) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    document.body.classList.add(BODY_LOCK_CLASS)
    const raf = window.requestAnimationFrame(() => initialFocusRef.current?.focus({ preventScroll: true }))
    console.log('[checkpoint] public_sidebar_open')

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null)
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove(BODY_LOCK_CLASS)
      const active = document.activeElement
      if (!active || active === document.body || panel?.contains(active)) {
        returnFocusRef?.current?.focus({ preventScroll: true })
      }
      console.log('[checkpoint] public_sidebar_close')
    }
  }, [open])
}
