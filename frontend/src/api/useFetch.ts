import { useState, useEffect } from 'react'

interface FetchState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export function useFetch<T>(url: string | null): FetchState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!url) {
      setData(null)
      setError(null)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    const { signal } = controller

    const fetchData = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(url, { signal })

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('No Data!')
          }
          throw new Error(`Server error: ${response.status}`)
        }

        const json = await response.json()

        if (json && typeof json === 'object' && 'data' in json && Array.isArray(json.data)) {
          setData(json.data as T)
        } else {
          setData(json as T)
        }

      } catch (err: unknown) {
        if (err instanceof Error) {
          if (err.name === 'AbortError') return
          setError(err.message)
        } else {
          setError('something went wrong.')
        }
        setData(null)
      } finally {
        if (!signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchData()

    return () => {
      controller.abort()
    }
  }, [url])

  return { data, loading, error }
}