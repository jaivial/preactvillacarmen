import { useEffect, useState } from 'preact/hooks'
import { apiGetJson } from './api'
import { normalizePublicMenu } from './backendAdapters'
import { groupMenuFrom, type GroupMenuSummary } from './groupMenus'
import { isGroupMenuTypeCode } from './menuTypeCodes'
import { prerenderData, setPrerenderData } from './prerenderData'
import type { PublicMenu } from './types'

const GROUP_MENU_API = '/api/public/group-menus'
const SNAPSHOT_RETRY_MS = 1_000
const SNAPSHOT_RETRY_MAX_MS = 30_000

async function fetchSnapshot(signal: AbortSignal) {
  // The host selects the restaurant; do not use a cross-origin API override.
  const url = new URL(`${GROUP_MENU_API}/snapshot`, window.location.origin)
  const snapshot = await apiGetJson<{ menus?: unknown } | null>(url.href, { cache: 'no-store', noStore: true, redirect: 'error', signal })
  if (!Array.isArray(snapshot?.menus)) throw new Error('Invalid group menu snapshot')
  const details: Record<string, PublicMenu> = {}
  const menus = snapshot.menus.map((raw: unknown) => {
    if (!raw || typeof raw !== 'object' || !('id' in raw) || !Number.isSafeInteger(raw.id)
      || !('active' in raw) || raw.active !== true || !('menu_public_active' in raw) || raw.menu_public_active !== true
      || !('price' in raw) || typeof raw.price !== 'string'
      || !('settings' in raw) || !raw.settings || typeof raw.settings !== 'object' || Array.isArray(raw.settings)
      || !('sections' in raw) || (raw.sections !== null && !Array.isArray(raw.sections))) {
      throw new Error('Invalid group menu detail')
    }
    const menu = normalizePublicMenu(raw)
    if (menu.id <= 0 || !menu.menu_title || !isGroupMenuTypeCode(menu.menu_type) || details[menu.id]) {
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
    let snapshotRetry: number | undefined
    let snapshotRetryDelay = SNAPSHOT_RETRY_MS

    const refresh = async () => {
      if (stopped) return
      const request = new AbortController()
      inFlight = request
      const timeout = window.setTimeout(() => request.abort(), 15_000)
      try {
        const { menus, details } = await fetchSnapshot(request.signal)
        // A newer invalidation is already queued. Never publish its predecessor.
        if (stopped || pending) return
        snapshotRetryDelay = SNAPSHOT_RETRY_MS
        const data = prerenderData()
        const catalog = { ...details }
        for (const [id, menu] of Object.entries(data.menus)) {
          if (!isGroupMenuTypeCode(menu.menu_type) && !catalog[id]) catalog[id] = menu
        }
        setPrerenderData({
          ...data,
          menus: catalog,
          groupMenus: menus,
          groupMenuDetails: details,
          groupMenuFrom: groupMenuFrom(menus, details),
        })
        setGroupMenus(menus)
        window.dispatchEvent(new Event('villacarmen:menus-updated'))
      } catch {
        if (!stopped && !pending) {
          setGroupMenus((previous) => previous ?? prerenderData().groupMenus ?? null)
          // A healthy stream may not repeat the invalidation for this change.
          snapshotRetry = window.setTimeout(refresh, snapshotRetryDelay)
          snapshotRetryDelay = Math.min(snapshotRetryDelay * 2, SNAPSHOT_RETRY_MAX_MS)
        }
      } finally {
        window.clearTimeout(timeout)
        inFlight = undefined
        if (pending && !stopped) {
          pending = false
          void refresh()
        }
      }
    }

    // An opening stream and its initial invalidate can arrive together.
    let initialFallback: number | undefined
    let scheduled: number | undefined
    const queueRefresh = () => {
      if (stopped) return
      window.clearTimeout(initialFallback)
      window.clearTimeout(snapshotRetry)
      initialFallback = undefined
      if (inFlight) {
        pending = true
        return
      }
      scheduled ??= window.setTimeout(() => {
        scheduled = undefined
        void refresh()
      }, 50)
    }
    let events: EventSource | undefined
    let reconnect: number | undefined
    let retryDelay = 3_000
    const connect = () => {
      const stream = new EventSource(`${GROUP_MENU_API}/events`)
      events = stream
      stream.addEventListener('open', () => {
        retryDelay = 3_000
        queueRefresh()
      })
      stream.addEventListener('invalidate', queueRefresh)
      stream.addEventListener('error', () => {
        if (stopped) return
        if (initialFallback !== undefined) queueRefresh()
        // HTTP errors can close EventSource permanently; leave native retries alone.
        if (stream.readyState !== EventSource.CLOSED) return
        stream.close()
        reconnect = window.setTimeout(connect, retryDelay)
        retryDelay = Math.min(retryDelay * 2, 30_000)
      })
    }
    const supportsEvents = typeof EventSource !== 'undefined'
    initialFallback = window.setTimeout(queueRefresh, supportsEvents ? 2_000 : 0)
    if (supportsEvents) connect()
    return () => {
      stopped = true
      window.clearTimeout(initialFallback)
      window.clearTimeout(scheduled)
      window.clearTimeout(snapshotRetry)
      window.clearTimeout(reconnect)
      events?.close()
      inFlight?.abort()
    }
  }, [enabled])

  return groupMenus
}
