import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { DocumentoEscritura, EstadisticasDashboard } from '../types'

interface DocumentContextType {
  documentos: DocumentoEscritura[]
  documentoActual: DocumentoEscritura | null
  estadisticas: EstadisticasDashboard
  agregarDocumento: (doc: DocumentoEscritura) => void
  actualizarDocumento: (id: string, doc: Partial<DocumentoEscritura>) => void
  eliminarDocumento: (id: string) => void
  setDocumentoActual: (doc: DocumentoEscritura | null) => void
  obtenerDocumento: (id: string) => DocumentoEscritura | undefined
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined)

const STORAGE_KEY = 'docufill_documentos'

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [documentos, setDocumentos] = useState<DocumentoEscritura[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          return parsed.map((doc: any) => ({
            ...doc,
            fechaCreacion: new Date(doc.fechaCreacion),
            fechaModificacion: new Date(doc.fechaModificacion)
          }))
        } catch {
          return []
        }
      }
    }
    return []
  })
  const [documentoActual, setDocumentoActual] = useState<DocumentoEscritura | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documentos))
  }, [documentos])

  const estadisticas: EstadisticasDashboard = {
    totalDocumentos: documentos.length,
    verificados: documentos.filter(d => d.estado === 'verificado').length,
    borradores: documentos.filter(d => d.estado === 'borrador').length,
    tiempoPromedio: documentos.length > 0 
      ? Math.round(documentos.reduce((acc, d) => acc + (d.tiempoGeneracion || 0), 0) / documentos.length)
      : 0,
  }

  const agregarDocumento = (doc: DocumentoEscritura) => {
    setDocumentos(prev => [doc, ...prev])
  }

  const actualizarDocumento = (id: string, updates: Partial<DocumentoEscritura>) => {
    setDocumentos(prev =>
      prev.map(doc =>
        doc.id === id ? { ...doc, ...updates, fechaModificacion: new Date() } : doc
      )
    )
  }

  const eliminarDocumento = (id: string) => {
    setDocumentos(prev => prev.filter(doc => doc.id !== id))
  }

  const obtenerDocumento = (id: string) => {
    return documentos.find(doc => doc.id === id)
  }

  return (
    <DocumentContext.Provider
      value={{
        documentos,
        documentoActual,
        estadisticas,
        agregarDocumento,
        actualizarDocumento,
        eliminarDocumento,
        setDocumentoActual,
        obtenerDocumento,
      }}
    >
      {children}
    </DocumentContext.Provider>
  )
}

export function useDocuments() {
  const context = useContext(DocumentContext)
  if (!context) {
    throw new Error('useDocuments debe usarse dentro de DocumentProvider')
  }
  return context
}
