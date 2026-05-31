import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import { AdminProvider, useAdmin } from '../context/AdminContext'

const ROLE_LABELS = {
  super_admin: 'Super Admin',
  moderator: 'Moderator',
  support: 'Support',
  finance: 'Finance',
  content_manager: 'Content Manager',
}

function AdminLayoutInner() {
  const { user, logout } = useAuthStore()
  const { nav, loading, adminUser } = useAdmin()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/teaser')
  }

  const roleKey = adminUser?.adminRole || user?.adminRole

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">РАБОТА KG</span>
            <span className="text-xs text-gray-400">Admin Panel</span>
            {roleKey && (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {ROLE_LABELS[roleKey] || roleKey}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm text-gray-700">{user?.name}</p>
              <p className="text-xs text-gray-400">{user?.email}</p>
            </div>
            <button type="button" onClick={() => navigate('/app/feed')} className="btn-secondary text-sm">В приложение</button>
            <button type="button" onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-600">Выйти</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-start">
        <aside className="bg-white border border-gray-200 rounded-xl p-3 lg:sticky lg:top-4">
          {loading ? (
            <p className="text-xs text-gray-400 px-3 py-2">Меню...</p>
          ) : (
            <nav className="space-y-1">
              {nav.map(item => (
                <NavLink
                  key={item.path}
                  to={`/admin/${item.path}`}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  return (
    <AdminProvider>
      <AdminLayoutInner />
    </AdminProvider>
  )
}
