import { useState, useEffect, useCallback, useRef } from 'react'
import { apiService, type ApiResponse } from '../services/api'

export interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export interface UseApiOptions<T> {
  immediate?: boolean
  deps?: any[]
  onSuccess?: (data: T) => void
  onError?: (error: string) => void
  lazy?: boolean
}

export function useApi<T>(
  apiCall: () => Promise<ApiResponse<T>>,
  options: UseApiOptions<T> = {}
): UseApiState<T> {
  const {
    immediate = true,
    deps = [],
    onSuccess,
    onError,
    lazy = false
  } = options

  const [state, setState] = useState<{
    data: T | null
    loading: boolean
    error: string | null
  }>({
    data: null,
    loading: immediate && !lazy,
    error: null,
  })

  const abortControllerRef = useRef<AbortController | null>(null)
  const mountedRef = useRef(true)

  const executeCall = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()
    
    setState(prev => ({
      ...prev,
      loading: true,
      error: null,
    }))

    try {
      const response = await apiCall()
      
      if (abortControllerRef.current?.signal.aborted || !mountedRef.current) {
        return
      }

      if (response.success && response.data !== undefined) {
        setState({
          data: response.data,
          loading: false,
          error: null,
        })
        onSuccess?.(response.data)
      } else {
        const errorMessage = response.error || 'Unknown error occurred'
        setState({
          data: null,
          loading: false,
          error: errorMessage,
        })
        onError?.(errorMessage)
      }
    } catch (error) {
      if (abortControllerRef.current?.signal.aborted || !mountedRef.current) {
        return
      }

      const errorMessage = error instanceof Error ? error.message : 'Network error'
      setState({
        data: null,
        loading: false,
        error: errorMessage,
      })
      onError?.(errorMessage)
    }
  }, [apiCall, onSuccess, onError])

  useEffect(() => {
    if (immediate && !lazy) {
      executeCall()
    }
  }, [immediate, lazy, executeCall, ...deps])

  useEffect(() => {
    return () => {
      mountedRef.current = false
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  return {
    ...state,
    refresh: executeCall,
  }
}

// Specialized hook for paginated data
export interface UsePaginatedApiState<T> extends UseApiState<T> {
  pagination: {
    page: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  } | null
  loadMore: () => Promise<void>
  reset: () => void
}

export function usePaginatedApi<T>(
  apiCall: (page: number, limit: number) => Promise<ApiResponse<{ data: T[]; pagination: any }>>,
  limit: number = 50,
  options: UseApiOptions<T[]> = {}
): UsePaginatedApiState<T[]> {
  const [page, setPage] = useState(1)
  const [allData, setAllData] = useState<T[]>([])
  const [pagination, setPagination] = useState<{
    page: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  } | null>(null)

  const apiHook = useApi(
    () => apiCall(page, limit),
    {
      ...options,
      deps: [page, limit, ...(options.deps || [])],
      onSuccess: (response) => {
        if (page === 1) {
          setAllData(response.data)
        } else {
          setAllData(prev => [...prev, ...response.data])
        }
        setPagination(response.pagination)
        options.onSuccess?.(response.data)
      }
    }
  )

  const loadMore = useCallback(async () => {
    if (pagination?.hasNext && !apiHook.loading) {
      setPage(prev => prev + 1)
    }
  }, [pagination?.hasNext, apiHook.loading])

  const reset = useCallback(() => {
    setPage(1)
    setAllData([])
    setPagination(null)
  }, [])

  return {
    data: allData,
    loading: apiHook.loading,
    error: apiHook.error,
    refresh: apiHook.refresh,
    pagination,
    loadMore,
    reset,
  }
}

// Hook for lazy-loaded charts data
export function useLazyChartData<T>(
  apiCall: () => Promise<ApiResponse<T>>,
  deps: any[] = []
) {
  const [isVisible, setIsVisible] = useState(false)
  const observerRef = useRef<HTMLDivElement | null>(null)

  const apiState = useApi(apiCall, {
    immediate: false,
    lazy: true,
    deps,
  })

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
          apiState.refresh()
        }
      },
      { threshold: 0.1 }
    )

    if (observerRef.current) {
      observer.observe(observerRef.current)
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current)
      }
    }
  }, [isVisible, apiState.refresh])

  return {
    ...apiState,
    observerRef,
    isVisible,
  }
}
