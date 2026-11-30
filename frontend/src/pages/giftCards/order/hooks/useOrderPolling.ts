import { useEffect, useState } from 'preact/hooks'
import { fetchOrderStatus } from '../../../../lib/giftCards/api'
import { nextPollDelay } from '../../../../lib/giftCards/format'
import type { Delivery, OrderStatus } from '../../../../lib/giftCards/types'

const TIMEOUT_MS = 120_000

export type PollState = { status: OrderStatus | 'loading' | 'timeout' | 'error'; purchaseToken?: string; deliveries?: Delivery[] }

/** Polling GET /api/gift-cards/orders/{sessionId} con backoff 2s→10s y timeout 2 min (P3b). */
export function useOrderPolling(sessionId: string): PollState {
  const [state, setState] = useState<PollState>({ status: 'loading' })
  useEffect(() => {
    if (!sessionId) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const started = Date.now()
    let attempt = 0
    let errors = 0
    const tick = async () => {
      try {
        const res = await fetchOrderStatus(sessionId)
        if (!alive) return
        errors = 0
        if (res.status !== 'pending') {
          setState({ status: res.status, purchaseToken: res.purchaseToken, deliveries: res.deliveries })
          return
        }
        setState({ status: 'pending' })
      } catch {
        if (!alive) return
        errors += 1
        if (errors >= 5) {
          setState({ status: 'error' })
          return
        }
      }
      if (Date.now() - started > TIMEOUT_MS) {
        setState({ status: 'timeout' })
        return
      }
      timer = setTimeout(tick, nextPollDelay(attempt++))
    }
    tick()
    return () => {
      alive = false
      if (timer) clearTimeout(timer)
    }
  }, [sessionId])
  return state
}
