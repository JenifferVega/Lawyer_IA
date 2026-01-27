import { motion } from 'framer-motion'
import { useAuth } from 'react-oidc-context'
import {
  FileText,
  CheckCircle,
  Edit3,
  Clock,
  Plus,
  BookOpen,
  History,
  ChevronRight,
  FolderOpen
} from 'lucide-react'
import { useDocuments } from '../context/DocumentContext'
import { PageType } from '../App'
import { EstadoDocumento } from '../types'

interface DashboardProps {
  onNavigate: (page: PageType) => void
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const auth = useAuth()
  const { documentos, estadisticas } = useDocuments()

  // Obtener nombre del usuario
  const userEmail = auth.user?.profile?.email as string || ''
  const userName = (auth.user?.profile?.name as string) || 
                   (auth.user?.profile?.given_name as string) || 
                   userEmail.split('@')[0] || 
                   'Usuario'

  const statsCards = [
    {
      label: 'Total Documentos',
      value: estadisticas.totalDocumentos,
      icon: FileText,
      color: 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Verificados',
      value: estadisticas.verificados,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Borradores',
      value: estadisticas.borradores,
      icon: Edit3,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Tiempo Promedio',
      value: estadisticas.tiempoPromedio > 0 ? `${estadisticas.tiempoPromedio} min` : '-',
      sublabel: estadisticas.tiempoPromedio > 0 ? 'por documento' : 'sin datos',
      icon: Clock,
      color: 'bg-slate-100 text-slate-600',
    },
  ]

  const quickActions = [
    {
      label: 'Nuevo Documento',
      sublabel: 'Crear escritura notarial',
      icon: Plus,
      primary: true,
      action: () => onNavigate('nuevo'),
    },
    {
      label: 'Transcribir',
      sublabel: 'Copiar texto de documentos',
      icon: BookOpen,
      action: () => onNavigate('transcribir'),
    },
    {
      label: 'Historial',
      sublabel: 'Ver documentos anteriores',
      icon: History,
      action: () => onNavigate('historial'),
    },
  ]

  const getEstadoBadge = (estado: EstadoDocumento) => {
    switch (estado) {
      case 'verificado':
        return (
          <span className="px-3 py-1 text-xs font-medium bg-emerald-50 text-emerald-600 rounded-full">
            Verificado
          </span>
        )
      case 'borrador':
        return (
          <span className="px-3 py-1 text-xs font-medium bg-amber-50 text-amber-700 rounded-full">
            Borrador
          </span>
        )
      case 'descargado':
        return (
          <span className="px-3 py-1 text-xs font-medium bg-blue-50 text-blue-600 rounded-full">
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 italic">
          ¡Bienvenido, {userName}!
        </h1>
        <p className="text-slate-500 mt-1">
          Automatiza el diligenciamiento de escrituras públicas con IA
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl p-5 border border-slate-200 hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  {stat.sublabel && (
                    <p className="text-xs text-slate-400">{stat.sublabel}</p>
                  )}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800">Documentos Recientes</h2>
            {documentos.length > 0 && (
              <button
                onClick={() => onNavigate('historial')}
                className="text-sm text-slate-500 hover:text-primary flex items-center gap-1 transition-colors"
              >
                Ver todos
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {documentos.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FolderOpen className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="font-semibold text-slate-700 mb-2">No hay documentos aún</h3>
              <p className="text-slate-500 text-sm mb-6">
                Crea tu primer documento para comenzar a automatizar tus escrituras
              </p>
              <button
                onClick={() => onNavigate('nuevo')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-light transition-all"
              >
                <Plus className="w-5 h-5" />
                Crear Documento
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {documentos.slice(0, 5).map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className={`
                      w-10 h-10 rounded-xl flex items-center justify-center
                      ${doc.estado === 'verificado' ? 'bg-emerald-50' : 'bg-amber-50'}
                    `}>
                      {getEstadoIcon(doc.estado)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 truncate">{doc.titulo}</p>
                      <p className="text-sm text-slate-400">{formatDate(doc.fechaCreacion)}</p>
                    </div>
                    {getEstadoBadge(doc.estado)}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Acciones Rápidas</h2>
          <div className="space-y-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <motion.button
                  key={action.label}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={action.action}
                  className={`
                    w-full flex items-center gap-3 p-4 rounded-xl text-left transition-all
                    ${action.primary
                      ? 'bg-primary text-white hover:bg-primary-light'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <div>
                    <p className="font-medium">{action.label}</p>
                    <p className={`text-sm ${action.primary ? 'text-white/70' : 'text-slate-500'}`}>
                      {action.sublabel}
                    </p>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}