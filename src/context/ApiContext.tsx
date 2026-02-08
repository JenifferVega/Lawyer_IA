// =============================================================================
//  ApiContext.tsx — Context provider para la Notarial Document Extraction API
//  Se comunica con VITE_API_URL, usa el token de OIDC para auth
// =============================================================================

import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react'
import { useAuth } from 'react-oidc-context'
import type {
  DocumentType,
  ExtractionResponse,
  BatchResponse,
  ClassifyResponse,
  DocumentTypesResponse,
  DocumentTypeDetailResponse,
  UserInfoResponse,
  StreamEvent,
  ApiErrorResponse,
} from '../types/apiTypes'

// ---------------------------------------------------------------------------
//  Error class
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  status: number
  detail: string

  constructor(status: number, detail: string) {
    super(detail)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

// ---------------------------------------------------------------------------
//  Context shape
// ---------------------------------------------------------------------------

interface ApiContextValue {
  /** Base URL from VITE_API_URL */
  baseUrl: string

  /** Whether the user has a valid auth token */
  isAuthenticated: boolean

  // -- Endpoints --

  /** Health check */
  healthCheck: () => Promise<boolean>

  /** List all supported document types */
  getDocumentTypes: () => Promise<DocumentTypesResponse>

  /** Get details for a specific document type */
  getDocumentTypeInfo: (docType: DocumentType) => Promise<DocumentTypeDetailResponse>

  /** Get current user info */
  getMe: () => Promise<UserInfoResponse>

  /** Classify documents without extracting */
  classifyDocuments: (files: File[]) => Promise<ClassifyResponse>

  /** Extract data from a single document */
  extractDocument: (
    docType: DocumentType,
    file: File,
    options?: { skipCleaning?: boolean }
  ) => Promise<ExtractionResponse>

  /** Extract with debug info */
  extractDocumentDebug: (
    docType: DocumentType,
    file: File
  ) => Promise<unknown>

  /** Batch extract (all at once) */
  extractBatch: (
    files: File[],
    options?: { skipCleaning?: boolean }
  ) => Promise<BatchResponse>

  /** Batch extract with streaming (SSE-style NDJSON) */
  extractBatchStream: (
    files: File[],
    options?: { skipCleaning?: boolean },
    onEvent?: (event: StreamEvent) => void
  ) => Promise<void>
}

const ApiContext = createContext<ApiContextValue | null>(null)

// ---------------------------------------------------------------------------
//  Provider
// ---------------------------------------------------------------------------

interface ApiProviderProps {
  children: ReactNode
}

export function ApiProvider({ children }: ApiProviderProps) {
  const auth = useAuth()

  const baseUrl = useMemo(() => {
    const url = import.meta.env.VITE_API_URL
    if (!url) {
      console.warn('[ApiProvider] VITE_API_URL is not set. API calls will fail.')
      return ''
    }
    // Remove trailing slash
    return url.replace(/\/+$/, '')
  }, [])

  // -- Auth token --
  const getToken = useCallback((): string | null => {
    return auth.user?.access_token ?? auth.user?.id_token ?? null
  }, [auth.user])

  // -- Base fetcher --
  const apiFetch = useCallback(
    async <T = unknown>(
      path: string,
      options: RequestInit = {}
    ): Promise<T> => {
      const token = getToken()
      const headers: Record<string, string> = {
        ...(options.headers as Record<string, string> ?? {}),
      }

      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      // Don't set Content-Type for FormData (browser sets boundary automatically)
      if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json'
      }

      const url = `${baseUrl}${path}`

      const response = await fetch(url, {
        ...options,
        headers,
      })

      if (!response.ok) {
        let detail = `HTTP ${response.status}`
        try {
          const err: ApiErrorResponse = await response.json()
          detail = err.detail || detail
        } catch {
          // couldn't parse error body
        }
        throw new ApiError(response.status, detail)
      }

      // Some endpoints might return empty body
      const text = await response.text()
      if (!text) return {} as T

      return JSON.parse(text) as T
    },
    [baseUrl, getToken]
  )

  // -- Build FormData from files --
  const buildFormData = useCallback((files: File | File[], fieldName = 'file'): FormData => {
    const fd = new FormData()
    if (Array.isArray(files)) {
      files.forEach((f) => fd.append('files', f))
    } else {
      fd.append(fieldName, files)
    }
    return fd
  }, [])

  // ---------------------------------------------------------------------------
  //  Endpoint implementations
  // ---------------------------------------------------------------------------

  const healthCheck = useCallback(async (): Promise<boolean> => {
    try {
      await apiFetch('/')
      return true
    } catch {
      return false
    }
  }, [apiFetch])

  const getDocumentTypes = useCallback(
    () => apiFetch<DocumentTypesResponse>('/document-types'),
    [apiFetch]
  )

  const getDocumentTypeInfo = useCallback(
    (docType: DocumentType) =>
      apiFetch<DocumentTypeDetailResponse>(`/document-types/${docType}`),
    [apiFetch]
  )

  const getMe = useCallback(
    () => apiFetch<UserInfoResponse>('/me'),
    [apiFetch]
  )

  const classifyDocuments = useCallback(
    (files: File[]) =>
      apiFetch<ClassifyResponse>('/classify', {
        method: 'POST',
        body: buildFormData(files),
      }),
    [apiFetch, buildFormData]
  )

  const extractDocument = useCallback(
    (
      docType: DocumentType,
      file: File,
      options?: { skipCleaning?: boolean }
    ) => {
      const params = new URLSearchParams()
      if (options?.skipCleaning) params.set('skip_cleaning', 'true')
      const qs = params.toString() ? `?${params.toString()}` : ''

      return apiFetch<ExtractionResponse>(`/extract/${docType}${qs}`, {
        method: 'POST',
        body: buildFormData(file),
      })
    },
    [apiFetch, buildFormData]
  )

  const extractDocumentDebug = useCallback(
    (docType: DocumentType, file: File) =>
      apiFetch<unknown>(`/extract/${docType}/debug`, {
        method: 'POST',
        body: buildFormData(file),
      }),
    [apiFetch, buildFormData]
  )

  const extractBatch = useCallback(
    (files: File[], options?: { skipCleaning?: boolean }) => {
      const params = new URLSearchParams()
      if (options?.skipCleaning) params.set('skip_cleaning', 'true')
      const qs = params.toString() ? `?${params.toString()}` : ''

      return apiFetch<BatchResponse>(`/extract/batch${qs}`, {
        method: 'POST',
        body: buildFormData(files),
      })
    },
    [apiFetch, buildFormData]
  )

  const extractBatchStream = useCallback(
    async (
      files: File[],
      options?: { skipCleaning?: boolean },
      onEvent?: (event: StreamEvent) => void
    ): Promise<void> => {
      const token = getToken()
      const params = new URLSearchParams()
      if (options?.skipCleaning) params.set('skip_cleaning', 'true')
      const qs = params.toString() ? `?${params.toString()}` : ''

      const fd = new FormData()
      files.forEach((f) => fd.append('files', f))

      const headers: Record<string, string> = {}
      if (token) headers['Authorization'] = `Bearer ${token}`

      const response = await fetch(`${baseUrl}/extract/batch/stream${qs}`, {
        method: 'POST',
        headers,
        body: fd,
      })

      if (!response.ok) {
        let detail = `HTTP ${response.status}`
        try {
          const err: ApiErrorResponse = await response.json()
          detail = err.detail || detail
        } catch {
          // ignore
        }
        throw new ApiError(response.status, detail)
      }

      // Read NDJSON stream
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response body for streaming')

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // Process complete lines
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? '' // keep incomplete line in buffer

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed) continue

          try {
            const event = JSON.parse(trimmed) as StreamEvent
            onEvent?.(event)
          } catch {
            console.warn('[Stream] Could not parse line:', trimmed)
          }
        }
      }

      // Process any remaining buffer
      if (buffer.trim()) {
        try {
          const event = JSON.parse(buffer.trim()) as StreamEvent
          onEvent?.(event)
        } catch {
          // ignore
        }
      }
    },
    [baseUrl, getToken]
  )

  // ---------------------------------------------------------------------------
  //  Context value
  // ---------------------------------------------------------------------------

  const value = useMemo<ApiContextValue>(
    () => ({
      baseUrl,
      isAuthenticated: !!auth.isAuthenticated,
      healthCheck,
      getDocumentTypes,
      getDocumentTypeInfo,
      getMe,
      classifyDocuments,
      extractDocument,
      extractDocumentDebug,
      extractBatch,
      extractBatchStream,
    }),
    [
      baseUrl,
      auth.isAuthenticated,
      healthCheck,
      getDocumentTypes,
      getDocumentTypeInfo,
      getMe,
      classifyDocuments,
      extractDocument,
      extractDocumentDebug,
      extractBatch,
      extractBatchStream,
    ]
  )

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>
}

// ---------------------------------------------------------------------------
//  Hook
// ---------------------------------------------------------------------------

export function useApi(): ApiContextValue {
  const ctx = useContext(ApiContext)
  if (!ctx) {
    throw new Error('useApi must be used within an <ApiProvider>')
  }
  return ctx
}