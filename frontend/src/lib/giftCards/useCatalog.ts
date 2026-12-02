import { useEffect, useState } from 'preact/hooks'
import { fetchCatalog } from './api'
import type { CatalogResponse } from './types'

export type CatalogState = { data: CatalogResponse | null; loading: boolean; error: string | null; status?: number }

/** Catálogo público compartido (header + páginas). Una sola petición por carga. */
/** HTTP status of an API error, undefined for network/blocked failures. */
export function errorStatus(err: unknown): number | undefined {
  const s = (err as { status?: unknown } | null)?.status
  return typeof s === 'number' ? s : undefined
}

export function useGiftCatalog(): CatalogState {
  const [state, setState] = useState<CatalogState>({ data: null, loading: true, error: null })
  useEffect(() => {
    let alive = true
    fetchCatalog()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((err: unknown) => alive && setState({ data: null, loading: false, error: err instanceof Error ? err.message : 'Error', status: errorStatus(err) }))
    return () => {
      alive = false
    }
  }, [])
  return state
}
