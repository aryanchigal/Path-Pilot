import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function AppLayout({ children }) {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/auth')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between p-4">
          <h1 className="text-lg font-bold text-slate-900">PathPilot</h1>
          <nav className="flex items-center gap-4 text-sm">
            <Link className="text-slate-700 hover:text-slate-900" to="/dashboard">
              Dashboard
            </Link>
            <Link className="text-slate-700 hover:text-slate-900" to="/goals">
              Goals
            </Link>
            <Link className="text-slate-700 hover:text-slate-900" to="/community">
              Community
            </Link>
            <button
              className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700"
              onClick={handleLogout}
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4">{children}</main>
    </div>
  )
}

export default AppLayout
