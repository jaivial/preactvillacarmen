import type { JSX } from 'preact'
import { useCallback, useState } from 'preact/hooks'
import { Send } from 'lucide-react'
import { postRecover } from '../../../../../lib/giftCards/api'
import { Alert } from '../../../../../ui/giftcards'

/** Recuperación de acceso por email: respuesta siempre igual (no revela si existe). */
export function RecoverForm() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'invalid'>('idle')
  const onInput = useCallback((ev: JSX.TargetedEvent<HTMLInputElement>) => setEmail(ev.currentTarget.value), [])
  const onSubmit = useCallback(
    async (ev: JSX.TargetedEvent<HTMLFormElement>) => {
      ev.preventDefault()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setState('invalid')
        return
      }
      setState('sending')
      await postRecover(email.trim()).catch(() => null)
      setState('sent')
    },
    [email],
  )
  const dismiss = useCallback(() => setState('idle'), [])
  return (
    <form data-ui="gc-recover-form" data-state={state} class="gc-recover" onSubmit={onSubmit} noValidate>
      <div data-slot="field" class={`gc-field${state === 'invalid' ? ' is-error' : ''}`}>
        <label data-slot="label" class="gc-label" for="gc-recover-email">Correo electrónico</label>
        <input data-slot="input" id="gc-recover-email" class="gc-input" type="email" autoComplete="email" placeholder="tu@email.com" value={email} onInput={onInput} aria-invalid={state === 'invalid'} />
        <small data-slot="hint" class="gc-hint">{state === 'invalid' ? 'Correo electrónico no válido' : 'Te enviaremos aquí las tarjetas y el recibo'}</small>
      </div>
      <button data-slot="submit" type="submit" class="gc-btn gc-btn--primary" disabled={state === 'sending'}>
        Reenviar acceso <Send data-slot="submit-icon" size={15} aria-hidden="true" />
      </button>
      {state === 'sent' ? (
        <Alert tone="success" title="Si existe una compra con ese email, te hemos enviado el enlace." onClose={dismiss}>
          Revisa también la carpeta de spam.
        </Alert>
      ) : null}
    </form>
  )
}
