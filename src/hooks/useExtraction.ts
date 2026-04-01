// =============================================================================
//  useExtraction.ts — Hook para el flujo completo de extracción
//  Upload → Classify → Review → Extract (stream) → Structured data
// =============================================================================

import { useState, useCallback, useRef } from 'react'
import { useApi, ApiError } from '../context/ApiContext'
import type {
  DocumentType,
  ClassifyResultItem,
  BatchResultItem,
  StreamEvent,
  ExtractedFields,
} from '../types/apiTypes'

// ---------------------------------------------------------------------------
//  Types for the extraction workflow
// ---------------------------------------------------------------------------

export type WorkflowStep =
  | 'idle'
  | 'classifying'
  | 'classified'
  | 'extracting'
  | 'extracted'
  | 'error'

export interface ClassifiedFile {
  /** Original File object */
  file: File
  /** Detected doc type */
  docType: DocumentType | string
  /** Classification confidence 0-1 */
  confidence: number
  /** Reasons for classification */
  signals: string[]
  /** User can override the type */
  overriddenType?: DocumentType
  /** First 200 chars preview */
  preview?: string | null
  /** File size in chars */
  sizeChars?: number | null
  /** Classification error */
  error?: string | null
}

export interface ExtractedFile {
  filename: string
  success: boolean
  docType: DocumentType | string
  fields: ExtractedFields | Record<string, unknown>
  warnings: string[]
  errors: string[]
  error?: string | null
  stats?: {
    chunks_processed: number
    entities_found: number
    fields_extracted: number
  } | null
}

export interface ExtractionProgress {
  currentFile: string
  processedCount: number
  totalCount: number
  percentage: number
}

// ---------------------------------------------------------------------------
//  Hook
// ---------------------------------------------------------------------------

export function useExtraction() {
  const api = useApi()

  // State
  const [step, setStep] = useState<WorkflowStep>('idle')
  const [classifiedFiles, setClassifiedFiles] = useState<ClassifiedFile[]>([])
  const [extractedFiles, setExtractedFiles] = useState<ExtractedFile[]>([])
  const [progress, setProgress] = useState<ExtractionProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Abort controller for cancellation
  const abortRef = useRef<AbortController | null>(null)

  // -------------------------------------------------------------------------
  //  Step 1: Classify uploaded files
  // -------------------------------------------------------------------------

  const classifyFiles = useCallback(
    async (files: File[]) => {
      setStep('classifying')
      setError(null)
      setClassifiedFiles([])
      setExtractedFiles([])

      try {
        const response = await api.classifyDocuments(files)

        // Map results back to files by filename
        const classified: ClassifiedFile[] = response.results.map(
          (result: ClassifyResultItem) => {
            const matchingFile = files.find(
              (f) => f.name === result.filename
            )
            return {
              file: matchingFile ?? new File([], result.filename),
              docType: result.doc_type,
              confidence: result.confidence,
              signals: result.signals,
              preview: result.preview,
              sizeChars: result.size_chars,
              error: result.error,
            }
          }
        )

        setClassifiedFiles(classified)
        setStep('classified')
        return classified
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `Error ${err.status}: ${err.detail}`
            : err instanceof Error
              ? err.message
              : 'Error desconocido al clasificar'
        setError(message)
        setStep('error')
        throw err
      }
    },
    [api]
  )

  // -------------------------------------------------------------------------
  //  Override a file's classification
  // -------------------------------------------------------------------------

  const overrideClassification = useCallback(
    (filename: string, newType: DocumentType) => {
      setClassifiedFiles((prev) =>
        prev.map((cf) =>
          cf.file.name === filename
            ? { ...cf, overriddenType: newType }
            : cf
        )
      )
    },
    []
  )

  // -------------------------------------------------------------------------
  //  Remove a file from the classified list
  // -------------------------------------------------------------------------

  const removeFile = useCallback((filename: string) => {
    setClassifiedFiles((prev) =>
      prev.filter((cf) => cf.file.name !== filename)
    )
  }, [])

  // -------------------------------------------------------------------------
  //  Step 2: Extract using batch/stream
  // -------------------------------------------------------------------------

  const extractAll = useCallback(
    async (options?: { skipCleaning?: boolean }) => {
      if (classifiedFiles.length === 0) return
      const classifiedNotUnknown = classifiedFiles.filter(
        (cf) => (cf.overriddenType ?? cf.docType) !== 'unknown'
      )
      if (classifiedNotUnknown.length === 0) return
      setStep('extracting')
      setError(null)
      setExtractedFiles([])
      setProgress({
        currentFile: '',
        processedCount: 0,
        totalCount: classifiedNotUnknown.length,
        percentage: 0,
      })

      const files = classifiedNotUnknown.map((cf) => cf.file)
      const results: ExtractedFile[] = []
      const docTypesMap: Record<string, string> = {}
      classifiedNotUnknown.forEach((cf) => {
        docTypesMap[cf.file.name] = cf.overriddenType ?? cf.docType
      })

      console.log("docTypesMap",docTypesMap)

      try {
        await api.extractBatchStream(files, { ...options, docTypes: JSON.stringify(docTypesMap) }, (event: StreamEvent) => {
          switch (event.event) {
            case 'start':
              setProgress((prev) => ({
                ...prev!,
                totalCount: event.total_files,
              }))
              break

            case 'processing':
              setProgress((prev) => ({
                ...prev!,
                currentFile: event.file,
              }))
              break

            case 'result': {
              const extracted: ExtractedFile = {
                filename: event.file,
                success: event.data.success,
                docType: event.data.classification.doc_type,
                fields: event.data.fields,
                warnings: event.data.warnings ?? [],
                errors: event.data.errors ?? [],
                error: event.data.error,
                stats: event.data.stats,
              }
              results.push(extracted)
              setExtractedFiles([...results])
              setProgress((prev) => ({
                ...prev!,
                processedCount: results.length,
                percentage: Math.round(
                  (results.length / prev!.totalCount) * 100
                ),
              }))
              break
            }

            case 'complete':
              setProgress({
                currentFile: '',
                processedCount: event.successful + event.failed,
                totalCount: event.total,
                percentage: 100,
              })
              break
          }
        })

        setStep('extracted')
        return results
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `Error ${err.status}: ${err.detail}`
            : err instanceof Error
              ? err.message
              : 'Error desconocido al extraer'
        setError(message)
        setStep('error')
        throw err
      }
    },
    [api, classifiedFiles]
  )

  // -------------------------------------------------------------------------
  //  Fallback: Extract using regular batch (no streaming)
  // -------------------------------------------------------------------------

  const extractAllBatch = useCallback(
    async (options?: { skipCleaning?: boolean }) => {
      if (classifiedFiles.length === 0) return

      setStep('extracting')
      setError(null)
      setExtractedFiles([])
      setProgress({
        currentFile: 'Procesando todos...',
        processedCount: 0,
        totalCount: classifiedFiles.length,
        percentage: 0,
      })

      const files = classifiedFiles.map((cf) => cf.file)

      try {
        const response = await api.extractBatch(files, options)

        const results: ExtractedFile[] = response.results.map(
          (r: BatchResultItem) => ({
            filename: r.filename,
            success: r.success,
            docType: r.classification.doc_type,
            fields: r.fields,
            warnings: r.warnings ?? [],
            errors: r.errors ?? [],
            error: r.error,
            stats: r.stats,
          })
        )

        setExtractedFiles(results)
        setProgress({
          currentFile: '',
          processedCount: results.length,
          totalCount: results.length,
          percentage: 100,
        })
        setStep('extracted')
        return results
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `Error ${err.status}: ${err.detail}`
            : err instanceof Error
              ? err.message
              : 'Error desconocido al extraer'
        setError(message)
        setStep('error')
        throw err
      }
    },
    [api, classifiedFiles]
  )

  // -------------------------------------------------------------------------
  //  Helpers: Get extracted fields by document type
  // -------------------------------------------------------------------------

  const getFieldsByType = useCallback(
    <T extends ExtractedFields>(docType: DocumentType): T | null => {
      const found = extractedFiles.find(
        (ef) => ef.success && ef.docType === docType
      )
      return (found?.fields as T) ?? null
    },
    [extractedFiles]
  )

  const getAllFieldsByType = useCallback(
    <T extends ExtractedFields>(docType: DocumentType): T[] => {
      return extractedFiles
        .filter((ef) => ef.success && ef.docType === docType)
        .map((ef) => ef.fields as T)
    },
    [extractedFiles]
  )

  // -------------------------------------------------------------------------
  //  Reset
  // -------------------------------------------------------------------------

  const reset = useCallback(() => {
    abortRef.current?.abort()
    setStep('idle')
    setClassifiedFiles([])
    setExtractedFiles([])
    setProgress(null)
    setError(null)
  }, [])

  // -------------------------------------------------------------------------
  //  Computed values
  // -------------------------------------------------------------------------

  const missingDocTypes = useCallback(
    (required: DocumentType[]): DocumentType[] => {
      const classified = new Set(
        classifiedFiles.map((cf) => cf.overriddenType ?? cf.docType)
      )
      return required.filter((t) => !classified.has(t))
    },
    [classifiedFiles]
  )

  const totalWarnings = extractedFiles.reduce(
    (sum, ef) => sum + ef.warnings.length,
    0
  )

  const totalErrors = extractedFiles.reduce(
    (sum, ef) => sum + ef.errors.length,
    0
  )

  const successCount = extractedFiles.filter((ef) => ef.success).length
  const failedCount = extractedFiles.filter((ef) => !ef.success).length

  return {
    // State
    step,
    classifiedFiles,
    extractedFiles,
    progress,
    error,

    // Actions
    classifyFiles,
    overrideClassification,
    removeFile,
    extractAll,
    extractAllBatch,
    reset,

    // Helpers
    getFieldsByType,
    getAllFieldsByType,
    missingDocTypes,

    // Computed
    totalWarnings,
    totalErrors,
    successCount,
    failedCount,
  }
}