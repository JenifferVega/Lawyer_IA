// =============================================================================
//  ClassificationPreview.tsx — Muestra resultados de clasificación
//  Permite al usuario corregir tipos antes de extraer
// =============================================================================

import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  ChevronDown,
  Trash2,
  RefreshCw,
} from 'lucide-react'
import type { ClassifiedFile } from '../../hooks/useExtraction'
import type { DocumentType } from '../../types/apiTypes'
import { DOCUMENT_TYPE_LABELS, DOCUMENT_TYPE_ICONS } from '../../types/apiTypes'

interface ClassificationPreviewProps {
  classifiedFiles: ClassifiedFile[]
  onOverrideType: (filename: string, newType: DocumentType) => void
  onRemoveFile: (filename: string) => void
  requiredTypes?: DocumentType[]
  missingTypes?: DocumentType[]
}

function confidenceBadge(confidence: number) {
  if (confidence >= 0.85) {
    return {
      icon: CheckCircle,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      label: 'Alta',
    }
  }
  if (confidence >= 0.5) {
    return {
      icon: AlertTriangle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      label: 'Media',
    }
  }
  return {
    icon: XCircle,
    color: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-200',
    label: 'Baja',
  }
}

const ALL_DOC_TYPES: DocumentType[] = [
  'unknown',
  'ctl',
  'cedula',
  'escritura',
  'sucesion',
  'carta_credito',
  'poder_bancario',
  'predial',
  'estado_cuenta',
  'valorizacion',
]

export default function ClassificationPreview({
  classifiedFiles,
  onOverrideType,
  onRemoveFile,
  requiredTypes = [],
  missingTypes = [],
}: ClassificationPreviewProps) {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">
            Documentos Clasificados
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Verifica que cada documento fue identificado correctamente
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400">
            {classifiedFiles.length} {classifiedFiles.length === 1 ? 'archivo' : 'archivos'}
          </span>
        </div>
      </div>

      {/* File list */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {classifiedFiles.map((cf, index) => {
            const effectiveType = (cf.overriddenType ?? cf.docType) as DocumentType
            const badge = confidenceBadge(cf.confidence)
            const BadgeIcon = badge.icon
            const icon = DOCUMENT_TYPE_ICONS[effectiveType] ?? '📄'
            const label = DOCUMENT_TYPE_LABELS[effectiveType] ?? cf.docType
            const isOverridden = !!cf.overriddenType

            return (
              <motion.div
                key={cf.file.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.05 }}
                layout
                className={`
                  bg-white rounded-xl border px-4 py-3.5
                  ${cf.error ? 'border-red-200' : isOverridden ? 'border-primary/30' : 'border-slate-200'}
                `}
              >
                <div className="flex items-center gap-3">
                  {/* Icon */}
                  <span className="text-xl flex-shrink-0">{icon}</span>

                  {/* File info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {cf.file.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500">{label}</span>
                      {isOverridden && (
                        <span className="flex items-center gap-1 text-xs text-primary bg-primary/5 px-1.5 py-0.5 rounded">
                          <RefreshCw className="w-3 h-3" />
                          Corregido
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Confidence badge */}
                  {!cf.error && (
                    <div
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${badge.bg} ${badge.color} ${badge.border} border`}
                    >
                      <BadgeIcon className="w-3.5 h-3.5" />
                      {Math.round(cf.confidence * 100)}%
                    </div>
                  )}

                  {/* Error state */}
                  {cf.error && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600 border border-red-200">
                      <XCircle className="w-3.5 h-3.5" />
                      Error
                    </div>
                  )}

                  {/* Type selector */}
                  <div className="relative">
                    <select
                      value={effectiveType}
                      onChange={(e) =>
                        onOverrideType(cf.file.name, e.target.value as DocumentType)
                      }
                      className="appearance-none bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-8 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
                    >
                      {ALL_DOC_TYPES.map((dt) => (
                        <option key={dt} value={dt}>
                          {DOCUMENT_TYPE_ICONS[dt]} {DOCUMENT_TYPE_LABELS[dt]}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => onRemoveFile(cf.file.name)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Error detail */}
                {cf.error && (
                  <p className="mt-2 text-xs text-red-500 pl-9">{cf.error}</p>
                )}

                {/* Signals (expandable in future, show top signal for now) */}
                {cf.signals.length > 0 && !cf.error && cf.confidence < 0.85 && (
                  <p className="mt-2 text-xs text-slate-400 pl-9 truncate">
                    💡 {cf.signals[0]}
                  </p>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Missing required documents warning */}
      {missingTypes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 rounded-xl border border-amber-200 p-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                Documentos requeridos faltantes
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {missingTypes.map((dt) => (
                  <span
                    key={dt}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-medium"
                  >
                    {DOCUMENT_TYPE_ICONS[dt]} {DOCUMENT_TYPE_LABELS[dt]}
                  </span>
                ))}
              </div>
              <p className="text-xs text-amber-600 mt-2">
                Puedes continuar sin estos documentos, pero algunos campos quedarán vacíos.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
