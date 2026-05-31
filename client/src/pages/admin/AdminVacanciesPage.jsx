import { useEffect, useState } from 'react'
import api from '../../api'
import { useAdmin } from '../../context/AdminContext'

export default function AdminVacanciesPage() {
  const { can } = useAdmin()
  const [status, setStatus] = useState('pending')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    api.get('/admin/vacancies', { params: { status, sort: 'newest' } })
      .then(r => setItems(r.data?.data || []))
      .catch(e => setError(e.response?.data?.error || 'Ошибка'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [status])

  const approve = async (id) => {
    await api.patch(`/admin/vacancies/${id}/approve`)
    load()
  }

  const reject = async (id) => {
    const comment = prompt('Причина отклонения?') || ''
    await api.patch(`/admin/vacancies/${id}/reject`, { comment })
    load()
  }

  const hide = async (id) => {
    await api.patch(`/admin/vacancies/${id}/hide`)
    load()
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Vacancy Moderation</h1>
          <p className="text-xs text-gray-500 mt-1">Approve / Reject / Hide</p>
        </div>
        <div className="flex gap-2">
          <select value={status} onChange={e => setStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="pending">pending</option>
            <option value="approved">approved</option>
            <option value="rejected">rejected</option>
            <option value="draft">draft</option>
            <option value="archived">archived</option>
          </select>
          <button onClick={load} className="btn-secondary text-sm">Обновить</button>
        </div>
      </div>

      {loading ? (
        <div className="text-gray-500">Загрузка...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : (
        <div className="space-y-3">
          {items.map(v => (
            <div key={v._id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">{v.title}</p>
                  <p className="text-sm text-gray-500">{v.company} · {v.city}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    status: {v.status} · hidden: {String(!!v.hidden)} · active: {String(!!v.isActive)}
                  </p>
                  {v.moderationComment && (
                    <p className="text-xs text-red-600 mt-2">Комментарий: {v.moderationComment}</p>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {can('vacancies.moderate') && v.status === 'pending' && (
                    <>
                      <button onClick={() => approve(v._id)} className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1.5 rounded-lg">Approve</button>
                      <button onClick={() => reject(v._id)} className="text-xs bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-lg">Reject</button>
                    </>
                  )}
                  {can('vacancies.moderate') && !v.hidden && (
                    <button onClick={() => hide(v._id)} className="text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1.5 rounded-lg">Hide</button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <div className="text-center text-gray-400 py-10">Ничего не найдено</div>
          )}
        </div>
      )}
    </div>
  )
}

