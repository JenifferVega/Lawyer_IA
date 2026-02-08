import { useState, useEffect } from 'react'
import { useAuth } from 'react-oidc-context'
import { DocumentProvider } from './context/DocumentContext'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
//import NuevoDocumento from './components/NewDocument'
import NuevoDocumento from './components/new-document/NewDocument'
import Historial from './components/History'
import Transcribir from './components/Transcribe'
import LoginPage from './components/LoginPage'

export type PageType = 'inicio' | 'nuevo' | 'historial' | 'transcribir'

export default function App() {
  const auth = useAuth()
  const [currentPage, setCurrentPage] = useState<PageType>('inicio')

  // Limpiar URL cuando el usuario está autenticado
  useEffect(() => {
    if (auth.isAuthenticated && window.location.search) {
      window.history.replaceState({}, document.title, '/')
    }
  }, [auth.isAuthenticated])

  // Mostrar loader mientras verifica autenticación
  if (auth.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500">Autenticando...</p>
        </div>
      </div>
    )
  }

  // Si hay error de autenticación
  if (auth.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center p-8">
          <p className="text-red-500 mb-4">Error: {auth.error.message}</p>
          <button 
            onClick={() => auth.signinRedirect()}
            className="px-4 py-2 bg-primary text-white rounded-lg"
          >
            Intentar de nuevo
          </button>
        </div>
      </div>
    )
  }

  // Si no está autenticado, mostrar login
  if (!auth.isAuthenticated) {
    return <LoginPage />
  }

  // Usuario autenticado - mostrar app
  const renderPage = () => {
    switch (currentPage) {
      case 'inicio':
        return <Dashboard onNavigate={setCurrentPage} />
      case 'nuevo':
        return <NuevoDocumento onNavigate={setCurrentPage} />
      case 'historial':
        return <Historial />
      case 'transcribir':
        return <Transcribir />
      default:
        return <Dashboard onNavigate={setCurrentPage} />
    }
  }

  return (
    <DocumentProvider>
      <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
        {renderPage()}
      </Layout>
    </DocumentProvider>
  )
}