import { useMemo } from 'preact/hooks'
import { Voucher } from '../../../../../ui/giftcards'
import type { GiftCard, GiftCardProduct } from '../../../../../lib/giftCards/types'

/** Ilustración del hero: voucher de muestra basado en el primer producto disponible. */
export function HeroArt(props: { product?: GiftCardProduct }) {
  const sample = useMemo<GiftCard | null>(() => {
    const p = props.product
    if (!p) return null
    return {
      id: 0,
      code: 'VC-XXXX-XXXX',
      productName: p.name,
      peoplePerCard: p.peoplePerCard,
      menus: p.menus.map((m) => m.name),
      qrImageUrl: '',
      qrUrl: '',
      status: 'available',
      expiresAt: new Date(Date.now() + p.validityMonths * 30.5 * 864e5).toISOString().slice(0, 10),
    }
  }, [props.product])
  return (
    <div data-ui="gc-hero-art" class="gc-hero__art" aria-hidden="true">
      {sample ? <Voucher card={sample} index={1} total={1} /> : null}
    </div>
  )
}
