import { useEffect, useState } from 'react'
import api from '../../api'
import { useAdmin } from '../../context/AdminContext'

export default function AdminReportsPage() {
  const { can } = useAdmin()
  const [status, setStatus] = useState('open')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api.get('/admin/reports', { params: { status: status || undefined } })
      .then(r => setItems(r.data?.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [status])

  const updateStatus = async (id, newStatus) => {
    const resolutionNote = newStatus === 'resolved' ? (prompt('Комментарий к решению?') || '') : ''
    await api.patch(`/admin/reports/${id}`, { status: newStatus, resolutionNote })
    load()
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Reports & Abuse</h1>
          <p className="text-xs text-gray-500">Жалобы и подозрительная активность</p>
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
          <option value="">Все</option>
          <option value="open">open</option>
          <option value="reviewing">reviewing</option>
          <option value="resolved">resolved</option>
          <option value="dismissed">dismissed</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Загрузка...</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="text-left px-4 py-3">От кого</th>
                <th className="text-left px-4 py-3">Тип</th>
                <th className="text-left px-4 py-3">Причина</th>
                <th className="text-left px-4 py-3">Статус</th>
                <th className="text-right px-4 py-3">Действия</th>
              </tr>
            </thead>
            <tbody>
              {items.map(r => (
                <tr key={r._id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div className="font-medium">{r.reporter?.name}</div>
                    <div className="text-xs text-gray-500">{r.reporter?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{r.targetType}</td>
                  <td className="px-4 py-3">
                    <div>{r.reason}</div>
                    {r.description && <div className="text-xs text-gray-500 mt-0.5">{r.description}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs">{r.status}</td>
                  <td className="px-4 py-3 text-right">
                    {can('reports.manage') && (
                      <div className="flex justify-end gap-1 flex-wrap">
                        {r.status === 'open' && (
                          <button type="button" onClick={() => updateStatus(r._id, 'reviewing')} className="text-xs bg-gray-100 px-2 py-1 rounded">Review</button>
                        )}
                        <button type="button" onClick={() => updateStatus(r._id, 'resolved')} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">Resolve</button>
                        <button type="button" onClick={() => updateStatus(r._id, 'dismissed')} className="text-xs bg-gray-50 px-2 py-1 rounded">Dismiss</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">Нет жалоб</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
