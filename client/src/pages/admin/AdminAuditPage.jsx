import { useEffect, useState } from 'react'
import api from '../../api'

export default function AdminAuditPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/audit')
      .then(r => setItems(r.data?.data || []))
      .catch(e => setError(e.response?.data?.error || 'Ошибка'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-gray-500">Загрузка...</div>
  if (error) return <div className="text-red-600">{error}</div>

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-4">Audit Log</h1>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="text-left px-4 py-3">When</th>
              <th className="text-left px-4 py-3">Who</th>
              <th className="text-left px-4 py-3">Action</th>
              <th className="text-left px-4 py-3">Entity</th>
            </tr>
          </thead>
          <tbody>
            {items.map(x => (
              <tr key={x._id} className="border-t border-gray-100">
                <td className="px-4 py-3 text-xs text-gray-500">{new Date(x.createdAt).toLocaleString('ru')}</td>
                <td className="px-4 py-3">
                  <div className="text-gray-900">{x.actor?.name || '—'}</div>
                  <div className="text-xs text-gray-500">{x.actor?.email || ''}</div>
                </td>
                <td className="px-4 py-3 text-gray-700">{x.action}</td>
                <td className="px-4 py-3 text-gray-700">{x.entity}{x.entityId ? ` · ${String(x.entityId).slice(-6)}` : ''}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-gray-400">Пока пусто</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

