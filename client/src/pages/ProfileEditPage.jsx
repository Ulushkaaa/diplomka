// client/src/pages/ProfileEditPage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import useAuthStore from '../store/authStore'

export default function ProfileEditPage() {
  const [form, setForm] = useState({ name: '', phone: '', city: '', skills: '', avatarUrl: '', bio: '' })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const { setUser } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/profile/me').then(r => {
      const u = r.data
      setForm({ name: u.name || '', phone: u.phone || '', city: u.city || '', skills: (u.skills || []).join(', '), avatarUrl: u.avatarUrl || '', bio: u.bio || '' })
    })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const { data } = await api.put('/profile/me', {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean)
      })
      setUser(data)
      setMsg('Сохранено!')
      setTimeout(() => navigate('/app/profile'), 800)
    } catch (e) {
      setMsg(e.response?.data?.error || 'Ошибка')
    } finally {
      setSaving(false)
    }
  }

  const fields = [
    { key: 'name', label: 'Имя', type: 'text', placeholder: 'Ваше имя' },
    { key: 'phone', label: 'Телефон', type: 'text', placeholder: '+996 700 ...' },
    { key: 'city', label: 'Город', type: 'text', placeholder: 'Бишкек' },
    { key: 'avatarUrl', label: 'Ссылка на аватар', type: 'url', placeholder: 'https://...' },
    { key: 'skills', label: 'Навыки (через запятую)', type: 'text', placeholder: 'React, Node.js, Python' },
    { key: 'bio', label: 'О себе', type: 'textarea', placeholder: 'Коротко о себе...' },
  ]

  return (
    <div className="px-4 py-6">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-indigo-600 mb-4">← Назад</button>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h1 className="text-xl font-bold text-gray-800 mb-5">Редактировать профиль</h1>
        {msg && <div className="bg-green-50 text-green-700 text-sm p-3 rounded-lg mb-4">{msg}</div>}
        <div className="space-y-4">
          {fields.map(f => (
            <div key={f.key}>
              <label className="block text-sm text-gray-600 mb-1">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  value={form[f.key]}
                  onChange={e => setForm({...form, [f.key]: e.target.value})}
                  placeholder={f.placeholder}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                />
              ) : (
                <input
                  type={f.type}
                  value={form[f.key]}
                  onChange={e => setForm({...form, [f.key]: e.target.value})}
                  placeholder={f.placeholder}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? 'Сохраняем...' : 'Сохранить'}
          </button>
          <button onClick={() => navigate(-1)} className="btn-secondary">Отмена</button>
        </div>
      </div>
    </div>
  )
}
