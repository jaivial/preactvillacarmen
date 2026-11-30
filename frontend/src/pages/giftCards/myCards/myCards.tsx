import { useCallback, useMemo, useState } from 'preact/hooks'
import { Download, Image as ImageIcon, MessageCircle, Share2 } from 'lucide-react'
import { conditionsToItems, formatDateEs, plural } from '../../../lib/giftCards/format'
import type { GiftCardStatus } from '../../../lib/giftCards/types'
import { Alert, ConditionsAccordion, StatusPill, Voucher } from '../../../ui/giftcards'
import { usePageHead } from '../shared/hooks/usePageHead'
import { InvalidLink } from './functionalComponents/InvalidLink/InvalidLink'
import { useMyCards } from './hooks/useMyCards'
import '../../../ui/giftcards'
import '../shared/styles/pages.css'

type Filter = 'all' | 'available' | 'used'

export function GiftCardsMyCardsPage(props: { params: { token: string } }) {
  const token = props.params.token
  const { data, state } = useMyCards(token)
  const [filter, setFilter] = useState<Filter>('all')
  const [noticeOpen, setNoticeOpen] = useState(true)
  usePageHead(useMemo(() => ({ title: 'Tus tarjetas regalo · Alquería Villa Carmen', robots: 'noindex, nofollow' }), []))

  const cards = data?.cards ?? []
  const counts = useMemo(() => {
    const c: Record<GiftCardStatus, number> = { available: 0, used: 0, expired: 0, voided: 0, pending_payment: 0 }
    cards.forEach((card) => (c[card.status] += 1))
    return c
  }, [cards])
  const visibleCards = useMemo(
    () => cards.map((card, i) => ({ card, index: i + 1 })).filter(({ card }) => filter === 'all' || card.status === filter),
    [cards, filter],
  )
  const conditions = useMemo(() => conditionsToItems(data?.conditionsMd ?? ''), [data])
  const pills = useMemo(
    () =>
      (Object.keys(counts) as GiftCardStatus[])
        .filter((s) => counts[s] > 0)
        .map((s) => ({ status: s, label: pillLabel(s, counts[s]) })),
    [counts],
  )
  const shareUrl = typeof window === 'undefined' ? '' : window.location.href
  const waHref = useMemo(() => `https://wa.me/?text=${encodeURIComponent(`Tus tarjetas regalo de Alquería Villa Carmen: ${shareUrl}`)}`, [shareUrl])
  const onShare = useCallback(async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Tarjetas regalo', url: shareUrl })
      else await navigator.clipboard.writeText(shareUrl)
    } catch {
      /* cancelado */
    }
  }, [shareUrl])
  const closeNotice = useCallback(() => setNoticeOpen(false), [])
  const tabs = useMemo(
    () => [
      { key: 'all' as const, label: `Todas (${cards.length})` },
      { key: 'available' as const, label: `Disponibles (${counts.available})` },
      { key: 'used' as const, label: `Usadas (${counts.used})` },
    ],
    [cards.length, counts],
  )

  if (state === 'invalid' || state === 'offline') {
    return (
      <div data-ui="gc-mycards-page" data-state={state} class="gc-page">
        <div data-slot="wrap" class="gc-wrap">
          <InvalidLink offline={state === 'offline'} />
        </div>
      </div>
    )
  }
  if (!data) return <div data-ui="gc-mycards-page" data-state="loading" class="gc-page" aria-busy="true" />

  const first = data.order.buyerName.split(' ')[0]
  const pdfUrl = data.order.receiptPdfUrl || ''
  const imageUrl = data.order.cardsImageUrl || ''
  return (
    <div data-ui="gc-mycards-page" data-state="ready" class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        <p data-slot="meta" class="gc-mycards__meta">
          Pedido #{data.order.number} · {formatDateEs(data.order.createdAt)}
        </p>
        <h1 data-slot="title" class="gc-h1">Tus tarjetas regalo</h1>
        <p data-slot="lead" class="gc-mycards__lead">
          Hola {first}: aquí tienes {cards.length === 1 ? 'tu tarjeta' : `tus ${cards.length} tarjetas`} ({plural(data.order.peopleTotal, 'comensal', 'comensales')}). Enseña cada QR en el restaurante; puedes reenviarlas a quien quieras.
        </p>
        <div data-slot="pills" class="gc-mycards__pills">
          {pills.map((p) => (
            <StatusPill key={p.status} status={p.status} label={p.label} />
          ))}
        </div>
        <div data-slot="actions" class="gc-mycards__actions">
          {pdfUrl ? (
            <a data-slot="pdf" class="gc-btn gc-btn--primary" href={pdfUrl} target="_blank" rel="noopener noreferrer" download>
              Descargar todas (PDF) <Download data-slot="pdf-icon" size={16} aria-hidden="true" />
            </a>
          ) : null}
          {imageUrl ? (
            <a data-slot="image" class={pdfUrl ? 'gc-btn' : 'gc-btn gc-btn--primary'} href={imageUrl} target="_blank" rel="noopener noreferrer" download>
              Descargar imagen <ImageIcon data-slot="image-icon" size={16} aria-hidden="true" />
            </a>
          ) : null}
          <a data-slot="whatsapp" class="gc-btn" href={waHref} target="_blank" rel="noopener noreferrer">
            Reenviar por WhatsApp <MessageCircle data-slot="whatsapp-icon" size={16} aria-hidden="true" />
          </a>
          <button data-slot="share" type="button" class="gc-btn" onClick={onShare}>
            Compartir enlace <Share2 data-slot="share-icon" size={16} aria-hidden="true" />
          </button>
        </div>
        <div data-slot="tabs" class="gc-tabs" role="tablist" aria-label="Filtrar tarjetas">
          {tabs.map((t) => (
            <button data-slot="tab" data-tab={t.key} key={t.key} type="button" role="tab" aria-selected={filter === t.key} onClick={() => setFilter(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
        <div data-slot="grid" class="gc-mycards__grid" role="tabpanel">
          {visibleCards.map(({ card, index }) => (
            <Voucher key={card.id} card={card} index={index} total={cards.length} layout="horizontal" />
          ))}
        </div>
        <div data-slot="stack" class="gc-mycards__stack">
          <ConditionsAccordion items={conditions} defaultOpen />
          {noticeOpen ? (
            <Alert tone="info" title="Este enlace es personal" onClose={closeNotice}>
              Cualquiera con el enlace puede ver y usar los QR. Si lo pierdes, recupéralo con tu email en /tarjetas-regalo/recuperar.
            </Alert>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function pillLabel(s: GiftCardStatus, n: number): string {
  switch (s) {
    case 'available':
      return `${n} ${n === 1 ? 'disponible' : 'disponibles'}`
    case 'used':
      return `${n} ${n === 1 ? 'usada' : 'usadas'}`
    case 'expired':
      return `${n} ${n === 1 ? 'caducada' : 'caducadas'}`
    case 'voided':
      return `${n} ${n === 1 ? 'anulada' : 'anuladas'}`
    default:
      return `${n} pago pendiente`
  }
}

/** /tarjetas-regalo/recuperar — formulario de recuperación standalone. */
export function GiftCardsRecoverPage() {
  usePageHead(useMemo(() => ({ title: 'Recuperar tarjetas regalo', robots: 'noindex' }), []))
  return (
    <div data-ui="gc-recover-page" class="gc-page">
      <div data-slot="wrap" class="gc-wrap">
        <InvalidLink title="Recupera tus tarjetas" text="Escribe el email con el que hiciste la compra y te reenviaremos el enlace a tus tarjetas." />
      </div>
    </div>
  )
}
