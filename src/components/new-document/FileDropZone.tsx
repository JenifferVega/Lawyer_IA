// =============================================================================
//  FileDropZone.tsx — Drag & drop unificado para carga de documentos
//  Acepta múltiples PDFs/imágenes, muestra preview de archivos cargados
// =============================================================================

import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, AlertCircle } from 'lucide-react'

interface FileDropZoneProps {
  files: File[]
  onFilesAdded: (files: File[]) => void
  onFileRemoved: (filename: string) => void
  disabled?: boolean
  maxFiles?: number
  acceptedTypes?: string[]
}

const DEFAULT_ACCEPTED = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
]

const ACCEPTED_EXTENSIONS = '.pdf, .jpg, .jpeg, .png'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileDropZone({
  files,
  onFilesAdded,
  onFileRemoved,
  disabled = false,
  maxFiles = 20,
  acceptedTypes = DEFAULT_ACCEPTED,
}: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const dragCounter = useRef(0)

  const validateAndAdd = useCallback(
    (incoming: FileList | File[]) => {
      setError(null)
      const newFiles: File[] = []
      const existingNames = new Set(files.map((f) => f.name))

      for (const file of Array.from(incoming)) {
        // Check type
        if (!acceptedTypes.includes(file.type)) {
          setError(`Archivo "${file.name}" no es un formato válido. Solo PDF, JPG o PNG.`)
          continue
        }

        // Check duplicates
        if (existingNames.has(file.name)) {
          continue // silently skip duplicates
        }

        // Check max
        if (files.length + newFiles.length >= maxFiles) {
          setError(`Máximo ${maxFiles} archivos permitidos.`)
          break
        }

        newFiles.push(file)
        existingNames.add(file.name)
      }

      if (newFiles.length > 0) {
        onFilesAdded(newFiles)
      }
    },
    [files, onFilesAdded, acceptedTypes, maxFiles]
  )

  // -- Drag events --
  const handleDragEnter = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (disabled) return
      dragCounter.current++
      setIsDragging(true)
    },
    [disabled]
  )

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current--
    if (dragCounter.current === 0) {
      setIsDragging(false)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current = 0
      setIsDragging(false)
      if (disabled) return
      validateAndAdd(e.dataTransfer.files)
    },
    [disabled, validateAndAdd]
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        validateAndAdd(e.target.files)
      }
      // Reset input so same file can be re-selected
      e.target.value = ''
    },
    [validateAndAdd]
  )

  const handleClick = useCallback(() => {
    if (!disabled) inputRef.current?.click()
  }, [disabled])

  const hasFiles = files.length > 0

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <motion.div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
        animate={{
          borderColor: isDragging ? 'var(--color-primary)' : hasFiles ? '#e2e8f0' : '#cbd5e1',
          backgroundColor: isDragging ? 'rgba(var(--color-primary-rgb), 0.04)' : 'transparent',
        }}
        className={`
          relative rounded-2xl border-2 border-dashed transition-colors
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${hasFiles ? 'p-6' : 'p-10'}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />

        {/* Empty state */}
        {!hasFiles && (
          <div className="text-center">
            <motion.div
              animate={{ y: isDragging ? -4 : 0 }}
              className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4"
            >
              <Upload className={`w-7 h-7 ${isDragging ? 'text-primary' : 'text-slate-400'}`} />
            </motion.div>
            <p className="font-semibold text-slate-700 mb-1">
              {isDragging ? 'Suelta los archivos aquí' : 'Arrastra tus documentos aquí'}
            </p>
            <p className="text-sm text-slate-400 mb-4">
              o haz click para seleccionar archivos
            </p>
            <div className="flex items-center justify-center gap-3 text-xs text-slate-400">
              <span className="px-2 py-1 bg-slate-100 rounded-md">PDF</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">JPG</span>
              <span className="px-2 py-1 bg-slate-100 rounded-md">PNG</span>
              <span className="text-slate-300">•</span>
              <span>Máx. {maxFiles} archivos</span>
            </div>
          </div>
        )}

        {/* Files loaded - compact view with add more */}
        {hasFiles && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600">
                {files.length} {files.length === 1 ? 'archivo cargado' : 'archivos cargados'}
              </p>
              <span className="text-xs text-primary font-medium">
                + Agregar más
              </span>
            </div>

            <div className="grid gap-2">
              <AnimatePresence mode="popLayout">
                {files.map((file) => (
                  <motion.div
                    key={file.name}
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, x: -20 }}
                    layout
                    className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 px-4 py-3 group"
                  >
                    <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onFileRemoved(file.name)
                      }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Drag overlay */}
        <AnimatePresence>
          {isDragging && hasFiles && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-primary/5 backdrop-blur-[2px] rounded-2xl flex items-center justify-center border-2 border-dashed border-primary"
            >
              <div className="text-center">
                <Upload className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="font-semibold text-primary">Suelta para agregar</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl"
          >
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400 hover:text-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
