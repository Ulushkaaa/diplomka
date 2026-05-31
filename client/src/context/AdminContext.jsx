import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api'

const AdminContext = createContext({
  loading: true,
  permissions: [],
  nav: [],
  adminUser: null,
  can: () => false,
})

export function AdminProvider({ children }) {
  const [loading, setLoading] = useState(true)
  const [permissions, setPermissions] = useState([])
  const [nav, setNav] = useState([])
  const [adminUser, setAdminUser] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/me')
      .then(r => {
        setPermissions(r.data.permissions || [])
        setNav(r.data.nav || [])
        setAdminUser(r.data.user || null)
      })
      .catch(e => setError(e.response?.data?.error || 'Нет доступа'))
      .finally(() => setLoading(false))
  }, [])

  const can = (perm) => {
    if (permissions.includes('*')) return true
    return permissions.includes(perm)
  }

  return (
    <AdminContext.Provider value={{ loading, permissions, nav, adminUser, can, error }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  return useContext(AdminContext)
}

export default AdminContext
