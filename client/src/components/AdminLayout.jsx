import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

const nav = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/users', label: 'Пользователи' },
  { to: '/admin/vacancies', label: 'Вакансии' },
  { to: '/admin/reports', label: 'Жалобы' },
  { to: '/admin/audit', label: 'Audit log' },
  { to: '/admin/references', label: 'Справочники' },
  { to: '/admin/notifications', label: 'Уведомления' },
]

export default function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/teaser')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-gray-900">РАБОТА KG</span>
            <span className="text-xs text-gray-400">Admin Panel</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-gray-700">{user?.name}</p>
              <p className="text-xs text-gray-400">{user?.adminRole || 'admin'}</p>
            </div>
            <button onClick={() => navigate('/app/feed')} className="btn-secondary text-sm">В приложение</button>
            <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-600">Выйти</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-start">
        <aside className="bg-white border border-gray-200 rounded-xl p-3 lg:sticky lg:top-4">
          <nav className="space-y-1">
            {nav.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

