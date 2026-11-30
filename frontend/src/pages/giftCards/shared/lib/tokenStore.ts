const KEY = 'vc.giftCards.tokens.v1'

/** Recuerda en este dispositivo los enlaces de compra abiertos (para /gc/v/:qrToken). */
export function rememberPurchaseToken(token: string) {
  try {
    const list = readPurchaseTokens().filter((t) => t !== token)
    localStorage.setItem(KEY, JSON.stringify([token, ...list].slice(0, 10)))
  } catch {
    /* noop */
  }
}

export function readPurchaseTokens(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]') as unknown
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}
