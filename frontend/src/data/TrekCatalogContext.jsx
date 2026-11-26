import { createContext, useContext, useEffect, useState } from 'react'
import { fetchFromApi } from '../lib/api'

const TrekCatalogContext = createContext(null)

export function TrekCatalogProvider({ children }) {
  const [treks, setTreks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    const fetchCatalog = async () => {
      const catalog = []
      let page = 1
      let response
      do {
        response = await fetchFromApi(`/treks/?page=${page}`, controller.signal)
        const results = response.results.map((trek) => {
          const price = Number(trek.price)
          const rating = Number(trek.rating)
          if (!Number.isFinite(price) || !Number.isFinite(rating)) {
            throw new Error('The server returned invalid trek data.')
          }
          return { ...trek, price, rating }
        })
        catalog.push(...results)
        page += 1
      } while (response.next)
      return catalog
    }

    fetchCatalog()
      .then(setTreks)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [reloadKey])

  const value = {
    treks,
    count: treks.length,
    loading,
    error,
    reload: () => setReloadKey((key) => key + 1),
  }
  return <TrekCatalogContext.Provider value={value}>{children}</TrekCatalogContext.Provider>
}

export function useTrekCatalog() {
  const catalog = useContext(TrekCatalogContext)
  if (!catalog) throw new Error('useTrekCatalog must be used within TrekCatalogProvider.')
  return catalog
}

export function CatalogFeedback({ loading, error, onRetry }) {
  if (!loading && !error) return null
  return <div className="mx-auto max-w-3xl px-5 py-20 text-center" role={error ? 'alert' : 'status'}>
    <p className="font-display text-2xl font-medium">{loading ? 'Finding your trails…' : 'We couldn’t load the trek catalog.'}</p>
    {error && <><p className="mt-3 text-sm text-ink/60">{error}</p><button onClick={onRetry} className="button-dark mt-6">Try again</button></>}
  </div>
}
