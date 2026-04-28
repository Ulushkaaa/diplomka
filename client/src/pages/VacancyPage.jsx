// client/src/pages/VacancyPage.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api'
import useAuthStore from '../store/authStore'

export default function VacancyPage() {
  const { id } = useParams()
  const [vacancy, setVacancy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applied, setApplied] = useState(false)
  const [applying, setApplying] = useState(false)
  const [msg, setMsg] = useState('')
  const user = useAuthStore(s => s.user)
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/vacancies/${id}`).then(r => setVacancy(r.data)).catch(() => navigate('/app/feed')).finally(() => setLoading(false))
  }, [id])

  const handleApply = async () => {
    setApplying(true)
    try {
      await api.post('/applications', { vacancyId: id })
      setApplied(true)
      setMsg('Отклик отправлен! Чат создан.')
    } catch (e) {
      setMsg(e.response?.data?.error || 'Ошибка')
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>
  if (!vacancy) return null

  return (
    <div className="px-4 py-6">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-indigo-600 mb-4 flex items-center gap-1">
        ← Назад
      </button>
      <div className="bg-white rounded-2xl border border-gray-100 p-6 fade-in">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{vacancy.title}</h1>
            <p className="text-gray-500 mt-1">{vacancy.company}</p>
          </div>
          {vacancy.salary && (
            <div className="text-right shrink-0">
              <span className="text-xl font-bold text-indigo-600">{vacancy.salary.toLocaleString()} KGS</span>
              <p className="text-xs text-gray-400">в месяц</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {vacancy.city && (
            <span className="flex items-center gap-1 text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
              📍 {vacancy.city}
            </span>
          )}
          {vacancy.tags?.map(tag => (
            <span key={tag} className="text-sm bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">{tag}</span>
          ))}
        </div>

        <div className="text-gray-700 leading-relaxed mb-6 whitespace-pre-wrap">{vacancy.description}</div>

        <div className="border-t border-gray-100 pt-4 mb-4">
          <p className="text-sm text-gray-500">Работодатель: <span className="text-gray-700 font-medium">{vacancy.employer?.name}</span></p>
        </div>

        {msg && (
          <div className={`text-sm p-3 rounded-lg mb-4 ${msg.includes('Отклик') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
            {msg}
            {msg.includes('Отклик') && (
              <button onClick={() => navigate('/app/chat')} className="ml-2 text-indigo-600 underline">Перейти к чатам</button>
            )}
          </div>
        )}

        {user?.role === 'candidate' && !applied && (
          <button onClick={handleApply} disabled={applying} className="btn-primary w-full py-3 text-base">
            {applying ? 'Отправляем...' : '📩 Откликнуться'}
          </button>
        )}
        {applied && (
          <div className="text-center text-green-600 font-medium">✅ Отклик отправлен</div>
        )}
        {user?.role === 'employer' && (
          <div className="text-sm text-gray-400 text-center">Вы просматриваете как работодатель</div>
        )}
      </div>
    </div>
  )
}
