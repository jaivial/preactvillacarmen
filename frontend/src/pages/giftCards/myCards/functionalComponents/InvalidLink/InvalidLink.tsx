import { Link2, WifiOff } from 'lucide-react'
import { StatusScreen } from '../../../../../ui/giftcards'
import { RecoverForm } from '../RecoverForm/RecoverForm'

/** P4b — enlace no válido / caducado / sin conexión. */
export function InvalidLink(props: { offline?: boolean; title?: string; text?: string }) {
  return (
    <StatusScreen
      tone="neutral"
      icon={props.offline ? <WifiOff data-slot="icon-svg" size={28} /> : <Link2 data-slot="icon-svg" size={28} />}
      title={props.title ?? (props.offline ? 'Sin conexión' : 'No encontramos estas tarjetas')}
      text={
        props.text ??
        (props.offline
          ? 'No hemos podido cargar tus tarjetas. Comprueba la conexión y vuelve a intentarlo, o pide que te reenviemos el acceso.'
          : 'El enlace no es válido o ha cambiado. Escribe el email de la compra y te reenviaremos el acceso.')
      }
    >
      <RecoverForm />
    </StatusScreen>
  )
}
