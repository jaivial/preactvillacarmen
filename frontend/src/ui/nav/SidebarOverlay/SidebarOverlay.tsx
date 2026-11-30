import '../sidebar.css'

export type SidebarOverlayProps = {
  open: boolean
  onClose: () => void
  testId?: string
}

/** Pub/SidebarOverlay (Figma 51:278): fondo rgba(0,0,0,.55) + blur 6px; click cierra. */
export function SidebarOverlay({ open, onClose, testId = 'sidebar-overlay' }: SidebarOverlayProps) {
  return (
    <div
      class="vcSidebarOverlay"
      data-ui="sidebar-overlay"
      data-testid={testId}
      data-state={open ? 'open' : 'closed'}
      aria-hidden="true"
      onClick={onClose}
    />
  )
}
