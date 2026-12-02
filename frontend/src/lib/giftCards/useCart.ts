import { useCallback, useEffect, useMemo, useState } from 'preact/hooks'
import { loadCart, saveCart, setLineQuantity } from './cart'
import { clampQuantity, computeCartTotals } from './format'
import type { CartLine, GiftCardProduct } from './types'

/** Carrito persistido en sessionStorage (P3c lo recupera tras cancelar). */
export function useGiftCart(products: GiftCardProduct[]) {
  const [lines, setLines] = useState<CartLine[]>(() => (typeof sessionStorage === 'undefined' ? [] : loadCart()))
  useEffect(() => saveCart(lines), [lines])
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
  // Descarta líneas de productos inexistentes / agotados cuando llega el catálogo.
  useEffect(() => {
    if (!products.length) return
    setLines((prev) => {
      const next = prev.filter((l) => byId.get(l.productId) && !byId.get(l.productId)!.soldOut)
      return next.length === prev.length ? prev : next
    })
  }, [products, byId])
  const setQuantity = useCallback(
    (productId: number, quantity: number) => {
      const p = byId.get(productId)
      if (!p || p.soldOut) return
      // Persist synchronously: the landing navigates to checkout right after
      // this call and unmounts before the saveCart effect runs (QA prod
      // 2026-11-30: «Comprar» opened an empty checkout).
      setLines((prev) => {
        const next = setLineQuantity(prev, productId, clampQuantity(quantity, p.maxPerOrder))
        saveCart(next)
        return next
      })
    },
    [byId],
  )
  const quantityOf = useMemo(() => {
    const m = new Map(lines.map((l) => [l.productId, l.quantity]))
    return (id: number) => m.get(id) ?? 0
  }, [lines])
  const totals = useMemo(() => computeCartTotals(lines, products), [lines, products])
  const detailed = useMemo(
    () => lines.map((l) => ({ line: l, product: byId.get(l.productId) })).filter((x): x is { line: CartLine; product: GiftCardProduct } => !!x.product),
    [lines, byId],
  )
  return { lines, setQuantity, quantityOf, totals, detailed }
}
