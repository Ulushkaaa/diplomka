// client/src/pages/EmployerApplicationsPage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const statusColor = { APPLIED: 'bg-blue-50 text-blue-700', REJECTED: 'bg-red-50 text-red-600' }
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export default function EmployerApplicationsPage() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const load = () => {
      api.get('/applications/employer').then(r => setApps(r.data)).catch(() => {}).finally(() => setLoading(false))
    }

    load()
    const intervalId = setInterval(load, WEEK_MS)
    return () => clearInterval(intervalId)
  }, [])

  const reject = async (id) => {
    try {
      const { data } = await api.patch(`/applications/${id}/reject`)
      setApps(prev => prev.map(a => a._id === id ? { ...a, status: data.status } : a))
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>

  return (
    <div className="px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-4">📋 Отклики на вакансии</h1>
      {apps.length === 0 ? (
        <div className="text-center text-gray-400 py-10">Откликов пока нет</div>
      ) : (
        <div className="space-y-3">
          {apps.map(app => (
            <div key={app._id} className="bg-white rounded-xl border border-gray-100 p-4 fade-in">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-semibold text-gray-800">{app.candidate?.name}</h3>
                  <p className="text-sm text-gray-500">{app.candidate?.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Вакансия: {app.vacancy?.title}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full shrink-0 ${statusColor[app.status]}`}>
                  {app.status === 'APPLIED' ? '📤 Новый' : '❌ Отклонён'}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => navigate('/app/chat')} className="btn-secondary text-xs">💬 Написать</button>
                {app.status === 'APPLIED' && (
                  <button onClick={() => reject(app._id)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                    Отклонить
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
