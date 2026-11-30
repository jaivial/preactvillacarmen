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
      qrUrl: `${typeof window !== 'undefined' ? window.location.origin : 'https://www.alqueriavillacarmen.com'}/tarjetas-regalo/${p.slug}`,
      status: 'available',
      expiresAt: new Date(Date.now() + p.validityMonths * 30.5 * 864e5).toISOString().slice(0, 10),
    }
  }, [props.product])
  return (
    <div data-ui="gc-hero-art" class="gc-hero__art" aria-hidden="true">
      <span data-slot="glow" class="gc-hero__glow" />
      {sample ? (
        <div data-slot="ticket" class="gc-hero__ticket">
          <Voucher card={sample} index={1} total={1} />
        </div>
      ) : null}
    </div>
  )
}
