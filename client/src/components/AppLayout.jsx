// client/src/components/AppLayout.jsx
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

const navItems = [
  { to: '/app/feed', label: 'Лента', icon: '🏠' },
  { to: '/app/map', label: 'Карта', icon: '🗺️' },
  { to: '/app/chat', label: 'Чаты', icon: '💬' },
  { to: '/app/profile', label: 'Профиль', icon: '👤' },
]

export default function AppLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/teaser')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top header - desktop */}
      <header className="hidden md:flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-indigo-600">РАБОТА KG</span>
          <span className="text-gray-400 text-sm">Карьерные вакансии</span>
        </div>
        <nav className="flex gap-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {item.icon} {item.label}
            </NavLink>
          ))}
          {user?.role === 'candidate' && (
            <NavLink to="/app/applications" className={({ isActive }) =>
              `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'}`
            }>📋 Отклики</NavLink>
          )}
          {user?.role === 'employer' && (
            <>
              <NavLink to="/app/employer/applications" className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'}`
              }>📋 Отклики</NavLink>
              <NavLink to="/app/employer/vacancy/new" className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'}`
              }>➕ Вакансия</NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) =>
              `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'}`
            }>🛠️ Admin</NavLink>
          )}
        </nav>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{user?.name}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            user?.role === 'employer'
              ? 'bg-purple-100 text-purple-700'
              : user?.role === 'admin'
                ? 'bg-gray-100 text-gray-700'
                : 'bg-green-100 text-green-700'
          }`}>
            {user?.role === 'employer' ? 'Работодатель' : user?.role === 'admin' ? 'Админ' : 'Кандидат'}
          </span>
          <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-500 transition-colors">
            Выйти
          </button>
        </div>
      </header>

      {/* Mobile header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 sticky top-0 z-40">
        <span className="text-xl font-bold text-indigo-600">РАБОТА KG</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{user?.name}</span>
          <button onClick={handleLogout} className="text-xs text-gray-400">Выйти</button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Bottom nav - mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 bottom-nav z-40">
        <div className="flex">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
                  isActive ? 'text-indigo-600' : 'text-gray-500'
                }`
              }
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
