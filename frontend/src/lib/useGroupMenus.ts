import { useEffect, useState } from 'preact/hooks'
import { apiGetJson } from './api'
import { groupMenuFrom } from './groupMenus'
import { fetchMenuByID } from './menuApi'
import { prerenderData, setPrerenderData } from './prerenderData'
import type { GroupMenuDisplay, GroupMenusDisplayResponse } from './types'

// Coordination id: group_menu_reference_v1
// Starts with the menus embedded at build time and refreshes list, prices and
// dishes from the live catalog. A failed request keeps what is on screen; null
// means there is nothing to show. The head follows through menus-updated.
export function useGroupMenus(enabled = true): GroupMenuDisplay[] | null | undefined {
  const [groupMenus, setGroupMenus] = useState<GroupMenuDisplay[] | null | undefined>(() => prerenderData().groupMenus)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const refresh = async () => {
      const list = await apiGetJson<GroupMenusDisplayResponse>('/api/menuDeGruposBackend/getActiveMenusForDisplay', { noStore: true })
      if (!list.success) throw new Error('group menus unavailable')
      const details = await Promise.all(list.menus.map((item) => fetchMenuByID(item.id).catch(() => undefined)))
      if (cancelled) return
      const data = prerenderData()
      const menus = { ...data.menus }
      for (const menu of details) if (menu) menus[String(menu.id)] = menu
      setPrerenderData({ ...data, menus, groupMenus: list.menus, groupMenuFrom: groupMenuFrom(list.menus, menus) })
      setGroupMenus(list.menus)
      window.dispatchEvent(new Event('villacarmen:menus-updated'))
    }
    refresh().catch(() => { if (!cancelled) setGroupMenus((prev) => prev ?? prerenderData().groupMenus ?? null) })
    return () => { cancelled = true }
  }, [enabled])

  return groupMenus
}
