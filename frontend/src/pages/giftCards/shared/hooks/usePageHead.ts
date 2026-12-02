import { useEffect } from 'preact/hooks'
import { applyHead, type HeadSpec } from '../../../../lib/giftCards/head'

/** Aplica title/meta/JSON-LD mientras la página está montada. Pasar un spec memoizado. */
export function usePageHead(spec: HeadSpec | null) {
  useEffect(() => (spec ? applyHead(spec) : undefined), [spec])
}
