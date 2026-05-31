import { Navigate } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext'

export default function AdminRoute({ permission, children }) {
  const { loading, can, error } = useAdmin()

  if (loading) return <div className="text-sm text-gray-500 py-8">Загрузка прав доступа...</div>
  if (error) return <div className="text-sm text-red-600 py-8">{error}</div>
  if (permission && !can(permission)) {
    return <Navigate to="/admin/dashboard" replace />
  }
  return children
}
