import type { ComponentChildren } from 'preact'
import { Link } from 'wouter-preact'
import { ChevronDown } from 'lucide-react'
import '../sidebar.css'

type Common = {
  label: ComponentChildren
  /** 'top' = Pub/SidebarNavItem · 'sub' = Pub/SidebarSubItem (Figma 51:270 / 51:277). */
  level?: 'top' | 'sub'
  active?: boolean
  icon?: ComponentChildren
  badge?: ComponentChildren
  testId: string
}

type LinkItem = Common & {
  href: string
  onNavigate?: () => void
  onPrefetch?: () => void
}

type ToggleItem = Common & {
  expanded: boolean
  controls: string
  onToggle: () => void
}

export type SidebarNavItemProps = LinkItem | ToggleItem

export function SidebarNavItem(props: SidebarNavItemProps) {
  const level = props.level || 'top'
  const cls = level === 'sub' ? 'vcSidebarItem vcSidebarItem--sub' : 'vcSidebarItem'
  const body = (
    <>
      {level === 'sub' ? <span class="vcSidebarItem__dot" data-slot="dot" data-testid={`${props.testId}-dot`} aria-hidden="true" /> : null}
      {props.icon ? <span class="vcSidebarItem__icon" data-slot="icon" data-testid={`${props.testId}-icon`} aria-hidden="true">{props.icon}</span> : null}
      <span class="vcSidebarItem__label" data-slot="label" data-testid={`${props.testId}-label`}>
        {props.label}
        {props.badge}
      </span>
    </>
  )

  if ('href' in props) {
    return (
      <Link
        href={props.href}
        className={cls}
        data-ui="sidebar-nav-item"
        data-testid={props.testId}
        data-state={props.active ? 'active' : 'default'}
        aria-current={props.active ? 'page' : undefined}
        onClick={props.onNavigate}
        onMouseEnter={props.onPrefetch}
        onFocus={props.onPrefetch}
      >
        {body}
      </Link>
    )
  }

  return (
    <button
      type="button"
      class={cls}
      data-ui="sidebar-nav-item"
      data-testid={props.testId}
      data-state={props.expanded ? 'expanded' : props.active ? 'active' : 'default'}
      aria-expanded={props.expanded}
      aria-controls={props.controls}
      onClick={props.onToggle}
    >
      {body}
      <ChevronDown className="vcSidebarItem__chevron" data-slot="chevron" data-testid={`${props.testId}-chevron`} size={18} aria-hidden="true" />
    </button>
  )
}
