import { useCallback, useEffect, useState } from 'preact/hooks'
import { fetchMyCards, isUuid } from '../../../../lib/giftCards/api'
import type { MyCardsResponse } from '../../../../lib/giftCards/types'
const REFRESH_MS = 60_000

function useDocumentVisible(): boolean {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden')
  useEffect(() => {
    const on = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  return visible
}

/** Carga + polling ligero y refresco al volver a la pestaña (estado en vivo de canjes). */
export function useMyCards(token: string) {
  const [data, setData] = useState<MyCardsResponse | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'invalid' | 'offline'>(() => (isUuid(token) || import.meta.env.DEV ? 'loading' : 'invalid'))
  const visible = useDocumentVisible()
  const load = useCallback(async () => {
    try {
      const res = await fetchMyCards(token)
      setData(res)
      setState('ready')
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      setState((prev) => (prev === 'ready' ? prev : /HTTP 4\d\d|no encontrad|not found/i.test(msg) ? 'invalid' : 'offline'))
    }
  }, [token])
  useEffect(() => {
    if (state === 'invalid' && !data) return
    if (!visible) return
    load()
    const id = setInterval(load, REFRESH_MS)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, visible])
  return { data, state }
}
