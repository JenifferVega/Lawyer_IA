// =============================================================================
//  ExtractionProgress.tsx — Progreso en tiempo real durante la extracción
//  Muestra cada archivo procesándose via streaming
// =============================================================================

import { motion, AnimatePresence } from 'framer-motion'
import {
  Loader2,
  CheckCircle,
  XCircle,
  Sparkles,
} from 'lucide-react'
import type { ExtractionProgress as ProgressData, ExtractedFile } from '../../hooks/useExtraction'
import { DOCUMENT_TYPE_LABELS, DOCUMENT_TYPE_ICONS } from '../../types/apiTypes'
import type { DocumentType } from '../../types/apiTypes'

interface ExtractionProgressProps {
  progress: ProgressData | null
  extractedFiles: ExtractedFile[]
  totalFiles: number
}

export default function ExtractionProgress({
  progress,
  extractedFiles,
  totalFiles,
}: ExtractionProgressProps) {
  const percentage = progress?.percentage ?? 0
  const isComplete = percentage >= 100

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="text-center">
        <motion.div
          animate={isComplete ? { scale: [1, 1.1, 1] } : { rotate: 360 }}
          transition={
            isComplete
              ? { duration: 0.4 }
              : { duration: 2, repeat: Infinity, ease: 'linear' }
          }
          className="w-16 h-16 mx-auto mb-4 flex items-center justify-center"
        >
          {isComplete ? (
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
          ) : (
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
          )}
        </motion.div>

        <h3 className="text-lg font-bold text-slate-800">
          {isComplete ? '¡Extracción completada!' : 'Extrayendo información...'}
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          {isComplete
            ? `${extractedFiles.filter((f) => f.success).length} de ${totalFiles} documentos procesados exitosamente`
            : progress?.currentFile
              ? `Procesando: ${progress.currentFile}`
              : 'Preparando documentos...'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">
            {progress?.processedCount ?? 0} / {totalFiles} archivos
          </span>
          <span className="font-medium text-slate-700">{percentage}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-primary'}`}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Per-file results */}
      {extractedFiles.length > 0 && (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {extractedFiles.map((ef, index) => {
              const icon = DOCUMENT_TYPE_ICONS[ef.docType as DocumentType] ?? '📄'
              const label = DOCUMENT_TYPE_LABELS[ef.docType as DocumentType] ?? ef.docType

              return (
                <motion.div
                  key={ef.filename}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  layout
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl border
                    ${ef.success
                      ? 'bg-white border-slate-200'
                      : 'bg-red-50 border-red-200'}
                  `}
                >
                  <span className="text-lg">{icon}</span>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {ef.filename}
                    </p>
                    <p className="text-xs text-slate-400">{label}</p>
                  </div>

                  {ef.success ? (
                    <div className="flex items-center gap-2">
                      {ef.warnings.length > 0 && (
                        <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                          {ef.warnings.length} warning{ef.warnings.length > 1 ? 's' : ''}
                        </span>
                      )}
                      {ef.stats && (
                        <span className="text-xs text-slate-400">
                          {ef.stats.fields_extracted} campos
                        </span>
                      )}
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-red-600 truncate max-w-[200px]">
                        {ef.error ?? 'Error'}
                      </span>
                      <XCircle className="w-5 h-5 text-red-500" />
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Still processing indicator */}
          {!isComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-200"
            >
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
              <p className="text-sm text-slate-400">
                {progress?.currentFile
                  ? `Procesando ${progress.currentFile}...`
                  : 'Esperando siguiente archivo...'}
              </p>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  )
}
