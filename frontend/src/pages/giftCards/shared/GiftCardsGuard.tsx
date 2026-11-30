import { useMemo } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import { Link } from 'wouter-preact'
import { useGiftCatalog } from '../../../lib/giftCards/useCatalog'
import { usePageHead } from './hooks/usePageHead'
import { Alert } from '../../../ui/giftcards'
import './styles/pages.css'

/**
 * 404 explícito del API: solo aquí se marca noindex. Sin el placeholder
 * genérico «Ruta creada. Página en migración.» (QA prod 2026-11-30).
 */
export function GiftNotFound(props: { title?: string; backHref?: string; backLabel?: string }) {
  usePageHead(useMemo(() => ({ robots: 'noindex, follow' }), []))
  return (
    <div data-ui="gc-not-found" class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        <Alert tone="info" title={props.title ?? 'Página no encontrada'}>
          <Link data-slot="back" href={props.backHref ?? '/'} className="gc-textlink">
            {props.backLabel ?? 'Volver al inicio'}
          </Link>
        </Alert>
      </div>
    </div>
  )
}

/** Fallo de red / API bloqueada: no tocar el head del servidor (sigue index). */
export function GiftLoadError() {
  return (
    <div data-ui="gc-load-error" class="gc-page" role="status">
      <div data-slot="wrap" class="gc-wrap">
        <p data-slot="message">No hemos podido cargar las tarjetas regalo. Recarga la página en unos segundos.</p>
      </div>
    </div>
  )
}

/** Gating (contrato): sin Stripe charges_enabled → 404 público. */
export function GiftCardsGuard(props: { children: ComponentChildren }) {
  const { data, loading, error, status } = useGiftCatalog()
  // gift_cards_seo_routes_v1: el head del servidor (index) manda salvo 404 explícito.
  if (loading) return <div data-ui="gc-guard-loading" class="gc-page" aria-busy="true" />
  if (error) return status === 404 ? <GiftNotFound /> : <GiftLoadError />
  // Solo una respuesta explícita stripeReady=false es 404/noindex; datos ausentes
  // o incompletos (bloqueo, caché, respuesta rara) nunca tocan el robots del servidor.
  if (data?.stripeReady === false) return <GiftNotFound />
  if (!data) return <GiftLoadError />
  return <>{props.children}</>
}
