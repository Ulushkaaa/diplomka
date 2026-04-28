// client/src/pages/ApplicationsPage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const statusLabel = { APPLIED: '📤 Отправлен', REJECTED: '❌ Отклонено' }
const statusColor = { APPLIED: 'bg-blue-50 text-blue-700', REJECTED: 'bg-red-50 text-red-600' }
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export default function ApplicationsPage() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const load = () => {
      api.get('/applications/my').then(r => setApps(r.data)).catch(() => {}).finally(() => setLoading(false))
    }

    load()
    const intervalId = setInterval(load, WEEK_MS)
    return () => clearInterval(intervalId)
  }, [])

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>

  return (
    <div className="px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-4">📋 Мои отклики</h1>
      {apps.length === 0 ? (
        <div className="text-center text-gray-400 py-10">
          <p>У вас пока нет откликов</p>
          <button onClick={() => navigate('/app/feed')} className="btn-primary mt-4">Смотреть вакансии</button>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map(app => (
            <div key={app._id} className="bg-white rounded-xl border border-gray-100 p-4 fade-in">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-gray-800 cursor-pointer hover:text-indigo-600"
                    onClick={() => navigate(`/app/vacancies/${app.vacancy?._id}`)}>
                    {app.vacancy?.title}
                  </h3>
                  <p className="text-sm text-gray-500">{app.vacancy?.company} · {app.vacancy?.city}</p>
                  {app.vacancy?.salary && (
                    <p className="text-sm text-indigo-600 font-medium">{app.vacancy.salary.toLocaleString()} KGS</p>
                  )}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full shrink-0 ${statusColor[app.status]}`}>
                  {statusLabel[app.status]}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(app.createdAt).toLocaleDateString('ru')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
