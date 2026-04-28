// client/src/pages/FeedPage.jsx
import { useEffect, useState } from 'react'
import api from '../api'
import VacancyCard from '../components/VacancyCard'
import useAuthStore from '../store/authStore'
import { Link } from 'react-router-dom'

export default function FeedPage() {
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ city: '', tag: '', salaryFrom: '' })
  const user = useAuthStore(s => s.user)

  const load = () => {
    setLoading(true)
    const params = {}
    if (filters.city) params.city = filters.city
    if (filters.tag) params.tag = filters.tag
    if (filters.salaryFrom) params.salaryFrom = filters.salaryFrom
    api.get('/vacancies', { params }).then(r => setVacancies(r.data)).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const cities = ['Бишкек', 'Ош', 'Каракол', 'Джалал-Абад']

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-800">Вакансии</h1>
        {user?.role === 'employer' && (
          <Link to="/app/employer/vacancy/new" className="btn-primary text-sm">+ Добавить</Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-5 flex flex-wrap gap-3">
        <select
          value={filters.city}
          onChange={e => setFilters({...filters, city: e.target.value})}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 min-w-[120px] focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          <option value="">Все города</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input
          placeholder="Навык (React, Python...)"
          value={filters.tag}
          onChange={e => setFilters({...filters, tag: e.target.value})}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 min-w-[140px] focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <input
          type="number"
          placeholder="Зарплата от"
          value={filters.salaryFrom}
          onChange={e => setFilters({...filters, salaryFrom: e.target.value})}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
        <button onClick={load} className="btn-primary text-sm">Найти</button>
        <button onClick={() => { setFilters({ city: '', tag: '', salaryFrom: '' }); setTimeout(load, 0) }} className="btn-secondary text-sm">Сброс</button>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-10">Загрузка...</div>
      ) : vacancies.length === 0 ? (
        <div className="text-center text-gray-400 py-10">Вакансий не найдено</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vacancies.map(v => <VacancyCard key={v._id} vacancy={v} />)}
        </div>
      )}
    </div>
  )
}
