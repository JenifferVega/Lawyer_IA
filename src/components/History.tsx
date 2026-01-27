import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  FileText, 
  CheckCircle, 
  Edit3, 
  Download,
  Trash2,
  MoreVertical,
  Calendar,
  Clock,
  Eye,
  FolderOpen,
  Plus,
  AlertTriangle
} from 'lucide-react'
import { useDocuments } from '../context/DocumentContext'
import { EstadoDocumento } from '../types'

interface HistorialProps {
  onNavigate?: (page: string) => void
}

export default function Historial({ onNavigate }: HistorialProps) {
  const { documentos, eliminarDocumento, actualizarDocumento } = useDocuments()
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState<EstadoDocumento | 'todos'>('todos')
  const [menuAbierto, setMenuAbierto] = useState<string | null>(null)
  const [confirmandoEliminar, setConfirmandoEliminar] = useState<string | null>(null)

  const documentosFiltrados = documentos.filter(doc => {
    const coincideBusqueda = doc.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      doc.datosInmueble?.matriculaInmobiliaria?.toLowerCase().includes(busqueda.toLowerCase())
    const coincideEstado = filtroEstado === 'todos' || doc.estado === filtroEstado
    return coincideBusqueda && coincideEstado
  })

  const getEstadoBadge = (estado: EstadoDocumento) => {
    switch (estado) {
      case 'verificado':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-emerald-50 text-emerald-600 rounded-full">
            <CheckCircle className="w-3 h-3" />
            Verificado
          </span>
        )
      case 'borrador':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-amber-50 text-amber-700 rounded-full">
            <Edit3 className="w-3 h-3" />
            Borrador
          </span>
        )
      case 'descargado':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-blue-50 text-blue-600 rounded-full">
            <Download className="w-3 h-3" />
            Descargado
          </span>
        )
    }
  }

  const getEstadoIcon = (estado: EstadoDocumento) => {
    switch (estado) {
      case 'verificado':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />
      case 'borrador':
        return <Edit3 className="w-5 h-5 text-amber-500" />
      default:
        return <FileText className="w-5 h-5 text-slate-400" />
    }
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date)
  }

  const formatTiempo = (minutos?: number) => {
    if (!minutos) return '-'
    if (minutos < 60) return `${minutos} min`
    const horas = Math.floor(minutos / 60)
    const mins = minutos % 60
    return `${horas}h ${mins}m`
  }

  const handleEliminar = (id: string) => {
    eliminarDocumento(id)
    setConfirmandoEliminar(null)
    setMenuAbierto(null)
  }

  const handleMarcarVerificado = (id: string) => {
    actualizarDocumento(id, { estado: 'verificado' })
    setMenuAbierto(null)
  }

  const handleDescargar = (id: string) => {
    actualizarDocumento(id, { estado: 'descargado' })
    setMenuAbierto(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Historial de Documentos</h1>
        <p className="text-slate-500 mt-1">Gestiona y revisa tus escrituras anteriores</p>
      </div>

      {documentos.length > 0 && (
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, matrícula..."
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value as EstadoDocumento | 'todos')}
              className="px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all bg-white"
            >
              <option value="todos">Todos los estados</option>
              <option value="borrador">Borradores</option>
              <option value="verificado">Verificados</option>
              <option value="descargado">Descargados</option>
            </select>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {documentos.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-700 mb-2">No hay documentos en el historial</h3>
            <p className="text-slate-500 text-sm mb-6">
              Los documentos que crees aparecerán aquí para que puedas gestionarlos
            </p>
            {onNavigate && (
              <button
                onClick={() => onNavigate('nuevo')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-light transition-all"
              >
                <Plus className="w-5 h-5" />
                Crear Documento
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-slate-50 border-b border-slate-100">
              <div className="col-span-5 text-sm font-medium text-slate-500">Documento</div>
              <div className="col-span-2 text-sm font-medium text-slate-500">Estado</div>
              <div className="col-span-2 text-sm font-medium text-slate-500">Fecha</div>
              <div className="col-span-2 text-sm font-medium text-slate-500">Tiempo</div>
              <div className="col-span-1"></div>
            </div>

            <div className="divide-y divide-slate-100">
              {documentosFiltrados.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">No se encontraron documentos</p>
                  <p className="text-sm text-slate-400 mt-1">Intenta con otros filtros de búsqueda</p>
                </div>
              ) : (
                documentosFiltrados.map((doc, index) => (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-50 transition-colors"
                  >
                    <div className="col-span-12 md:col-span-5">
                      <div className="flex items-center gap-3">
                        <div className={`
                          w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                          ${doc.estado === 'verificado' ? 'bg-emerald-50' : 'bg-amber-50'}
                        `}>
                          {getEstadoIcon(doc.estado)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate">{doc.titulo}</p>
                          <p className="text-sm text-slate-400">
                            {doc.tipoEscritura === 'compraventa_simple' ? 'Compraventa Simple' : 'Compraventa con Hipoteca'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="col-span-6 md:col-span-2">
                      {getEstadoBadge(doc.estado)}
                    </div>

                    <div className="col-span-6 md:col-span-2">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">{formatDate(doc.fechaCreacion)}</span>
                      </div>
                    </div>

                    <div className="hidden md:flex col-span-2 items-center gap-2 text-slate-500">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{formatTiempo(doc.tiempoGeneracion)}</span>
                    </div>

                    <div className="col-span-12 md:col-span-1 flex justify-end relative">
                      <button
                        onClick={() => setMenuAbierto(menuAbierto === doc.id ? null : doc.id)}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>

                      <AnimatePresence>
                        {menuAbierto === doc.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-10"
                          >
                            <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                              <Eye className="w-4 h-4" />
                              Ver documento
                            </button>
                            <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                              <Edit3 className="w-4 h-4" />
                              Editar
                            </button>
                            {doc.estado === 'borrador' && (
                              <button 
                                onClick={() => handleMarcarVerificado(doc.id)}
                                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50 transition-colors"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Marcar verificado
                              </button>
                            )}
                            <button 
                              onClick={() => handleDescargar(doc.id)}
                              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              Descargar Word
                            </button>
                            <hr className="my-2 border-slate-100" />
                            <button 
                              onClick={() => setConfirmandoEliminar(doc.id)}
                              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-danger hover:bg-danger/5 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                              Eliminar
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {documentos.length > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-500">
          <p>Mostrando {documentosFiltrados.length} de {documentos.length} documentos</p>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      <AnimatePresence>
        {confirmandoEliminar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setConfirmandoEliminar(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm w-full"
            >
              <div className="w-12 h-12 bg-danger/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-danger" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 text-center mb-2">
                ¿Eliminar documento?
              </h3>
              <p className="text-slate-500 text-center text-sm mb-6">
                Esta acción no se puede deshacer. El documento será eliminado permanentemente.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmandoEliminar(null)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50 transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleEliminar(confirmandoEliminar)}
                  className="flex-1 px-4 py-2.5 bg-danger text-white rounded-xl font-medium hover:bg-danger/90 transition-all"
                >
                  Eliminar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
