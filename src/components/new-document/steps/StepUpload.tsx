// =============================================================================
//  StepUpload.tsx — Paso 1 del wizard: Carga → Clasificar → Extraer
// =============================================================================

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Sparkles,
  ArrowRight,
  Loader2,
  RotateCcw,
} from 'lucide-react'
import FileDropZone from '../FileDropZone'
import ClassificationPreview from '../ClassificationPreview'
import ExtractionProgress from '../ExtractionProgress'
import { type WorkflowStep } from '../../../hooks/useExtraction'
import type { useExtraction } from '../../../hooks/useExtraction'

// ---------------------------------------------------------------------------
//  Types
// ---------------------------------------------------------------------------

interface StepUploadProps {
  extraction: ReturnType<typeof useExtraction>
  onExtractionComplete: () => void
}

// ---------------------------------------------------------------------------
//  Sub-steps within Step 1
// ---------------------------------------------------------------------------

type UploadPhase = 'upload' | 'classified' | 'extracting'

function phaseFromWorkflow(step: WorkflowStep): UploadPhase {
  switch (step) {
    case 'idle':
      return 'upload'
    case 'classifying':
      return 'upload'
    case 'classified':
      return 'classified'
    case 'extracting':
      return 'extracting'
    case 'extracted':
      return 'extracting'
    case 'error':
      return 'upload'
    default:
      return 'upload'
  }
}

// ---------------------------------------------------------------------------
//  Component
// ---------------------------------------------------------------------------

export default function StepUpload({
  extraction,
  onExtractionComplete,
}: StepUploadProps) {
  const [files, setFiles] = useState<File[]>([])

  const {
    step: workflowStep,
    classifiedFiles,
    extractedFiles,
    progress,
    error: extractionError,
    classifyFiles,
    overrideClassification,
    removeFile,
    extractAll,
    reset: resetExtraction,
  } = extraction

  const phase = phaseFromWorkflow(workflowStep)

  // -- File management --
  const handleFilesAdded = useCallback(
    (newFiles: File[]) => {
      setFiles((prev) => [...prev, ...newFiles])
    },
    []
  )

  const handleFileRemoved = useCallback(
    (filename: string) => {
      setFiles((prev) => prev.filter((f) => f.name !== filename))
      removeFile(filename)
    },
    [removeFile]
  )

  // -- Classify --
  const handleClassify = useCallback(async () => {
    if (files.length === 0) return
    await classifyFiles(files)
  }, [files, classifyFiles])

  // -- Extract --
  const handleExtract = useCallback(async () => {
    try {
      await extractAll()
      onExtractionComplete()
    } catch {
      // error is captured in extraction state
    }
  }, [extractAll, onExtractionComplete])

  // -- Reset --
  const handleReset = useCallback(() => {
    setFiles([])
    resetExtraction()
  }, [resetExtraction])

  return (
    <div className="space-y-8">
      {/* ================================================================= */}
      {/*  Upload phase                                                      */}
      {/* ================================================================= */}

      {phase === 'upload' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Carga de Documentos
            </h2>
            <p className="text-slate-500 mt-1">
              Sube todos los documentos del caso: cédulas, CTL, escrituras, prediales, cartas de crédito, etc.
            </p>
          </div>

          <FileDropZone
            files={files}
            onFilesAdded={handleFilesAdded}
            onFileRemoved={handleFileRemoved}
            disabled={workflowStep === 'classifying'}
          />

          {/* Error */}
          {extractionError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600"
            >
              {extractionError}
            </motion.div>
          )}

          {/* Info box */}
          <div className="bg-primary/5 rounded-2xl p-5 border border-primary/20">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium text-primary">Clasificación inteligente</p>
                <p className="text-sm text-slate-600 mt-1">
                  El sistema identificará automáticamente el tipo de cada documento
                  (CTL, cédula, escritura, predial, etc.) y te permitirá corregir antes de extraer los datos.
                </p>
              </div>
            </div>
          </div>

          {/* Classify button */}
          <div className="flex justify-end">
            <button
              onClick={handleClassify}
              disabled={files.length === 0 || workflowStep === 'classifying'}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {workflowStep === 'classifying' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Clasificando...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Clasificar Documentos
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/*  Classification results                                            */}
      {/* ================================================================= */}

      {phase === 'classified' && (
        <div className="space-y-6">
          <ClassificationPreview
            classifiedFiles={classifiedFiles}
            onOverrideType={overrideClassification}
            onRemoveFile={handleFileRemoved}
          />

          {/* Actions */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Volver a cargar
            </button>

            <button
              onClick={handleExtract}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-hover transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Extraer Datos con IA
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/*  Extraction in progress                                            */}
      {/* ================================================================= */}

      {phase === 'extracting' && (
        <ExtractionProgress
          progress={progress}
          extractedFiles={extractedFiles}
          totalFiles={classifiedFiles.length}
        />
      )}
    </div>
  )
}