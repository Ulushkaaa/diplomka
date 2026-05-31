import { useEffect, useState } from 'react'
import api from '../../api'
import { useAdmin } from '../../context/AdminContext'

export default function AdminResumesPage() {
  const { can } = useAdmin()
  const [status, setStatus] = useState('pending')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api.get('/admin/resumes', { params: { status } })
      .then(r => setItems(r.data?.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [status])

  const approve = async (id) => {
    await api.patch(`/admin/resumes/${id}/approve`)
    load()
  }

  const reject = async (id) => {
    const comment = prompt('Причина отклонения?') || ''
    await api.patch(`/admin/resumes/${id}/reject`, { comment })
    load()
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Resume Moderation</h1>
          <p className="text-xs text-gray-500">Спам, дубликаты, неподходящий контент</p>
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
          <option value="pending">pending</option>
          <option value="approved">approved</option>
          <option value="rejected">rejected</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Загрузка...</p>
      ) : (
        <div className="space-y-3">
          {items.map(r => (
            <div key={r._id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{r.title}</p>
                  <p className="text-sm text-gray-500">{r.candidate?.name} · {r.candidate?.email}</p>
                  <p className="text-xs text-gray-400 mt-1">{r.city} · spam score: {r.spamScore}</p>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{r.summary}</p>
                  {r.moderationComment && <p className="text-xs text-red-600 mt-1">{r.moderationComment}</p>}
                </div>
                {can('resumes.moderate') && r.status === 'pending' && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => approve(r._id)} className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg">Approve</button>
                    <button type="button" onClick={() => reject(r._id)} className="text-xs bg-red-50 text-red-700 px-3 py-1.5 rounded-lg">Reject</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="text-center text-gray-400 py-10">Нет резюме</p>}
        </div>
      )}
    </div>
  )
}
