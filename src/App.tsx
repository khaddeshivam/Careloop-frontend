import { AuthProvider, useAuth } from './features/auth/AuthContext'
import { AuthPage } from './features/auth/AuthPage'
import { AppShell } from './components/shell/AppShell'
import './styles/shell.css'

function Application() {
  const { user, loading } = useAuth()
  if (loading) return <div className="app-loading"><span className="ui-spinner"/> Restoring your secure session…</div>
  return user ? <AppShell /> : <AuthPage />
}

export default function App() {
  return <AuthProvider><Application /></AuthProvider>
}
