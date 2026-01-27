import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from 'react-oidc-context'
import { 
  Home, 
  Plus, 
  History, 
  BookOpen, 
  LogOut,
  FileText
} from 'lucide-react'
import { PageType } from '../App'

interface LayoutProps {
  children: ReactNode
  currentPage: PageType
  onNavigate: (page: PageType) => void
}

export default function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const auth = useAuth()
  console.log('👤 Usuario:', auth.user?.profile)

  
  // Obtener datos del usuario
  const userEmail = auth.user?.profile?.email || ''
  const userName = auth.user?.profile?.name || 
                  auth.user?.profile?.given_name || 
                  auth.user?.profile?.preferred_username ||
                  userEmail.split('@')[0] || 
                  'Usuario'
  const userInitial = userName.charAt(0).toUpperCase()

  // Función para cerrar sesión
  function handleLogout() {
    const domain = import.meta.env.VITE_COGNITO_DOMAIN
    const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID
    const logoutUri = 'http://localhost:5173'
    
    auth.removeUser()
    window.location.href = `https://${domain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`
  }

  const navItems = [
    { id: 'inicio' as PageType, label: 'Inicio', icon: Home },
    { id: 'nuevo' as PageType, label: 'Nuevo', icon: Plus },
    { id: 'historial' as PageType, label: 'Historial', icon: History },
    { id: 'transcribir' as PageType, label: 'Transcribir', icon: BookOpen },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xl font-bold text-primary">DocuFill</span>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                const Icon = item.icon
                const isActive = currentPage === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all
                      ${isActive 
                        ? 'bg-primary text-white' 
                        : 'text-slate-600 hover:bg-slate-100'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                )
              })}
            </nav>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold">
                  {userInitial}
                </div>
                <span className="hidden md:block text-sm font-medium text-slate-700">
                  {userName}
                </span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200">
        <div className="flex items-center justify-around py-2">
          {navItems.map(item => {
            const Icon = item.icon
            const isActive = currentPage === item.id
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`
                  flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all
                  ${isActive ? 'text-primary' : 'text-slate-400'}
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <main className="pt-20 pb-24 md:pb-8">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="max-w-7xl mx-auto px-4 md:px-8"
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}