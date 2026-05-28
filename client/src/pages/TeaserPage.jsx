// client/src/pages/TeaserPage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import VacancyCard from '../components/VacancyCard'
import useAuthStore from '../store/authStore'

export default function TeaserPage() {
  const [vacancies, setVacancies] = useState([])
  const navigate = useNavigate()
  const token = useAuthStore(s => s.token)

  useEffect(() => {
    if (token) { navigate('/app/feed'); return; }
    api.get('/vacancies', { params: { limit: 8 } })
      .then(r => setVacancies((r.data?.data || []).slice(0, 8)))
      .catch(() => {})
  }, [token])

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white">
      {/* Hero */}
      <div className="text-center py-12 px-4">
        <div className="text-4xl font-bold text-indigo-700 mb-2">РАБОТА KG</div>
        <p className="text-xl text-gray-600 mb-6">Найди работу мечты в Кыргызстане</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={() => navigate('/login')} className="btn-primary px-8 py-3 text-base">
            Войти
          </button>
          <button onClick={() => navigate('/register')} className="btn-secondary px-8 py-3 text-base">
            Регистрация
          </button>
        </div>
      </div>

      {/* Blurred vacancies */}
      <div className="max-w-5xl mx-auto px-4 pb-12">
        <h2 className="text-lg font-semibold text-gray-700 mb-4 text-center">
          🔒 {vacancies.length} вакансий доступно — войдите для просмотра
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {vacancies.slice(0, 3).map(v => (
                <VacancyCard key={v._id} vacancy={v} blurred />
            ))}
        </div>
        <div className="mt-8 text-center">
          <button onClick={() => navigate('/register')} className="btn-primary px-10 py-3 text-base">
            Зарегистрироваться бесплатно
          </button>
        </div>
      </div>
    </div>
  )
}
