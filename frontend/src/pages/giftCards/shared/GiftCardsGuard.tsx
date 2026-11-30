import type { ComponentChildren } from 'preact'
import { Placeholder } from '../../../routes/client/Placeholder'
import { useGiftCatalog } from '../../../lib/giftCards/useCatalog'
import '../../../ui/giftcards'
import './styles/pages.css'

/** Gating (contrato): sin Stripe charges_enabled → 404 público. */
export function GiftCardsGuard(props: { children: ComponentChildren }) {
  const { data, loading, error } = useGiftCatalog()
  if (loading) return <div data-ui="gc-guard-loading" class="gc-page" aria-busy="true" />
  if (error || !data?.stripeReady) return <Placeholder title="404" />
  return <>{props.children}</>
}
