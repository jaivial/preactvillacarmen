import { useCallback, useEffect, useState } from 'preact/hooks'
import { fetchAvailability } from '../../../../lib/giftCards/api'
import type { AvailabilityResponse } from '../../../../lib/giftCards/types'

export function useAvailability(enabled: boolean, month: string, people: number, productIds: number[]) {
  const [data, setData] = useState<AvailabilityResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)
  const key = productIds.join(',')
  useEffect(() => {
    if (!enabled || people <= 0) return
    let alive = true
    setLoading(true)
    setError(null)
    fetchAvailability(month, people, productIds)
      .then((res) => alive && setData(res))
      .catch(() => alive && setError('No pudimos cargar la disponibilidad.'))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, month, people, key, nonce])
  const retry = useCallback(() => setNonce((n) => n + 1), [])
  return { data, loading, error, retry }
}
