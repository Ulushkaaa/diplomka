import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { useAdmin } from '../../context/AdminContext'

export default function AdminUsersPage() {
  const { can } = useAdmin()
  const [role, setRole] = useState('employer')
  const [q, setQ] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    api.get('/admin/users', { params: { role, q } })
      .then(r => setItems(r.data?.data || []))
      .catch(e => setError(e.response?.data?.error || 'Ошибка'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [role])

  const act = async (id, action) => {
    try {
      if (action === 'softDelete') await api.delete(`/admin/users/${id}`)
      else await api.patch(`/admin/users/${id}/${action}`)
      load()
    } catch (e) {
      alert(e.response?.data?.error || 'Ошибка')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">User Management</h1>
          <p className="text-xs text-gray-500 mt-1">Employers / Candidates</p>
        </div>
        <div className="flex gap-2">
          <select value={role} onChange={e => setRole(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="employer">Employers</option>
            <option value="candidate">Candidates</option>
            <option value="admin">Admins</option>
          </select>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Поиск (имя/email)" className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-56" />
          <button onClick={load} className="btn-primary text-sm">Найти</button>
        </div>
      </div>

      {loading ? (
        <div className="text-gray-500">Загрузка...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="text-left px-4 py-3">Пользователь</th>
                <th className="text-left px-4 py-3">Роль</th>
                <th className="text-left px-4 py-3">Статус</th>
                <th className="text-right px-4 py-3">Действия</th>
              </tr>
            </thead>
            <tbody>
              {items.map(u => (
                <tr key={u._id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{u.name}</div>
                    <div className="text-xs text-gray-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-gray-700">{u.role}</div>
                    {u.adminRole && <div className="text-xs text-gray-500">{u.adminRole}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs text-gray-600">
                      {u.banned ? 'BANNED' : 'ACTIVE'} · {u.verified ? 'VERIFIED' : 'UNVERIFIED'}
                      {u.deletedAt ? ' · DELETED' : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2 flex-wrap">
                      <Link to={`/admin/users/${u._id}`} className="text-xs text-indigo-600 hover:underline px-2 py-1.5">Профиль</Link>
                      {can('users.ban') && !u.banned ? (
                        <button onClick={() => act(u._id, 'ban')} className="text-xs bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-lg">Ban</button>
                      ) : can('users.ban') ? (
                        <button onClick={() => act(u._id, 'unban')} className="text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-lg">Unban</button>
                      ) : null}
                      {can('users.verify') && !u.verified && (
                        <button onClick={() => act(u._id, 'verify')} className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1.5 rounded-lg">Verify</button>
                      )}
                      {can('users.ban') && (
                        <button onClick={() => act(u._id, 'softDelete')} className="text-xs bg-gray-50 text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded-lg">Soft delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-gray-400">Ничего не найдено</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

