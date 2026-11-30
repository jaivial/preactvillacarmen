import { QrCode } from 'lucide-react'

/** GC/QRCode — imagen QR servida desde BunnyCDN (nunca generada en cliente). */
export function QRCode(props: { src?: string; alt: string; size?: number; dimmed?: boolean }) {
  const size = props.size ?? 160
  return (
    <div data-ui="gc-qrcode" class={`gc-qr${props.dimmed ? ' is-dimmed' : ''}`} style={{ width: size, height: size }}>
      {props.src ? (
        <img data-slot="image" src={props.src} alt={props.alt} width={size} height={size} loading="lazy" decoding="async" />
      ) : (
        <QrCode data-slot="placeholder" size={Math.round(size * 0.8)} strokeWidth={1.2} aria-label={props.alt} />
      )}
    </div>
  )
}
