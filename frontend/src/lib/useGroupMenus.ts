import { useEffect, useState } from 'preact/hooks'
import { apiGetJson, apiUrl } from './api'
import { normalizePublicMenu } from './backendAdapters'
import { groupMenuFrom, type GroupMenuSummary } from './groupMenus'
import { isGroupMenuTypeCode } from './menuTypeCodes'
import { prerenderData, setPrerenderData } from './prerenderData'
import type { PublicMenu } from './types'

const GROUP_MENU_API = '/api/public/group-menus'

async function fetchSnapshot(signal: AbortSignal) {
  const snapshot = await apiGetJson<{ menus?: unknown } | null>(`${GROUP_MENU_API}/snapshot`, { cache: 'no-store', noStore: true, signal })
  if (!Array.isArray(snapshot?.menus)) throw new Error('Invalid group menu snapshot')
  const details: Record<string, PublicMenu> = {}
  const menus = snapshot.menus.map((raw: unknown) => {
    if (!raw || typeof raw !== 'object' || !('price' in raw) || typeof raw.price !== 'string'
      || !('settings' in raw) || !raw.settings || typeof raw.settings !== 'object' || Array.isArray(raw.settings)
      || !('sections' in raw) || (raw.sections !== null && !Array.isArray(raw.sections))) {
      throw new Error('Invalid group menu detail')
    }
    const menu = normalizePublicMenu(raw)
    if (!Number.isSafeInteger(menu.id) || menu.id <= 0 || !menu.menu_title || !isGroupMenuTypeCode(menu.menu_type)
      || !menu.active || !menu.menu_public_active || details[menu.id]) {
      throw new Error('Invalid group menu in snapshot')
    }
    details[menu.id] = menu
    return menu
  })
  return { menus, details }
}

// Coordination id: group_menu_reference_v1
// Seed with indexable HTML; only a complete snapshot replaces the last valid one.
export function useGroupMenus(enabled = true): GroupMenuSummary[] | null | undefined {
  const [groupMenus, setGroupMenus] = useState<GroupMenuSummary[] | null | undefined>(() => prerenderData().groupMenus)

  useEffect(() => {
    if (!enabled) return
    let stopped = false
    let pending = false
    let inFlight: AbortController | undefined

    const refresh = async () => {
      if (inFlight) {
        pending = true
        return
      }
      const request = new AbortController()
      inFlight = request
      const timeout = window.setTimeout(() => request.abort(), 15_000)
      try {
        const { menus, details } = await fetchSnapshot(request.signal)
        if (stopped) return
        const data = prerenderData()
        setPrerenderData({
          ...data,
          menus: { ...data.menus, ...details },
          groupMenus: menus,
          groupMenuDetails: details,
          groupMenuFrom: groupMenuFrom(menus, details),
        })
        setGroupMenus(menus)
        window.dispatchEvent(new Event('villacarmen:menus-updated'))
      } catch {
        if (!stopped) setGroupMenus((previous) => previous ?? prerenderData().groupMenus ?? null)
      } finally {
        window.clearTimeout(timeout)
        inFlight = undefined
        if (pending && !stopped) {
          pending = false
          void refresh()
        }
      }
    }

    const events = new EventSource(apiUrl(`${GROUP_MENU_API}/events`))
    // open also fires on reconnect, so a missed invalidation cannot leave stale data.
    events.addEventListener('open', refresh)
    events.addEventListener('invalidate', refresh)
    void refresh()
    return () => {
      stopped = true
      events.close()
      inFlight?.abort()
    }
  }, [enabled])

  return groupMenus
}
