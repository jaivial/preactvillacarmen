import { useEffect, useState } from 'preact/hooks'
import { QrCode } from 'lucide-react'

/** Genera un SVG data-URI con qrcode-generator (import diferido: fuera del bundle inicial). */
export async function qrDataUrl(value: string): Promise<string> {
  const { default: qrcode } = await import('qrcode-generator')
  const qr = qrcode(0, 'M')
  qr.addData(value)
  qr.make()
  const svg = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true })
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

/**
 * GC/QRCode — usa la imagen de BunnyCDN (src) y, si no existe, genera el QR en cliente a partir de `value` (qrUrl).
 */
export function QRCode(props: { src?: string; value?: string; alt: string; size?: number; dimmed?: boolean }) {
  const size = props.size ?? 160
  const [generated, setGenerated] = useState('')
  useEffect(() => {
    if (props.src || !props.value) return
    let alive = true
    qrDataUrl(props.value)
      .then((url) => alive && setGenerated(url))
      .catch(() => alive && setGenerated(''))
    return () => {
      alive = false
    }
  }, [props.src, props.value])
  const url = props.src || generated
  return (
    <div data-ui="gc-qrcode" data-source={props.src ? 'cdn' : generated ? 'client' : 'placeholder'} class={`gc-qr${props.dimmed ? ' is-dimmed' : ''}`} style={{ width: size, height: size }}>
      {url ? (
        <img data-slot="image" src={url} alt={props.alt} width={size} height={size} loading="lazy" decoding="async" />
      ) : (
        <QrCode data-slot="placeholder" size={Math.round(size * 0.8)} strokeWidth={1.2} aria-label={props.alt} />
      )}
    </div>
  )
}
