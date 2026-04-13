// client/src/pages/ProfilePage.jsx
import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'
import useAuthStore from '../store/authStore'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const { setUser } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/profile/me').then(r => { setProfile(r.data); setUser(r.data) }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>
  if (!profile) return null

  const initial = profile.name?.[0]?.toUpperCase() || '?'

  return (
    <div className="px-4 py-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-6 fade-in">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt="" className="w-16 h-16 rounded-full object-cover" />
            ) : initial}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{profile.name}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full ${profile.role === 'employer' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
              {profile.role === 'employer' ? 'Работодатель' : 'Кандидат'}
            </span>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex gap-2 text-sm">
            <span className="text-gray-400 w-24 shrink-0">📧 Email</span>
            <span className="text-gray-700">{profile.email}</span>
          </div>
          {profile.phone && (
            <div className="flex gap-2 text-sm">
              <span className="text-gray-400 w-24 shrink-0">📞 Телефон</span>
              <span className="text-gray-700">{profile.phone}</span>
            </div>
          )}
          {profile.city && (
            <div className="flex gap-2 text-sm">
              <span className="text-gray-400 w-24 shrink-0">📍 Город</span>
              <span className="text-gray-700">{profile.city}</span>
            </div>
          )}
          {profile.bio && (
            <div className="flex gap-2 text-sm">
              <span className="text-gray-400 w-24 shrink-0">О себе</span>
              <span className="text-gray-700">{profile.bio}</span>
            </div>
          )}
        </div>

        {profile.skills?.length > 0 && (
          <div className="mb-6">
            <p className="text-xs text-gray-400 mb-2">Навыки</p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map(s => (
                <span key={s} className="text-sm bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">{s}</span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 flex-wrap">
          <Link to="/app/profile/edit" className="btn-primary text-sm">✏️ Редактировать</Link>
          {profile.role === 'candidate' ? (
            <Link to="/app/applications" className="btn-secondary text-sm">📋 Мои отклики</Link>
          ) : (
            <>
              <Link to="/app/employer/applications" className="btn-secondary text-sm">📋 Отклики</Link>
              <Link to="/app/employer/vacancy/new" className="btn-secondary text-sm">➕ Вакансия</Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
