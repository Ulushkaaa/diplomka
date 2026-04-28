// client/src/pages/NewVacancyPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function NewVacancyPage() {
  const [form, setForm] = useState({
    title: '', company: '', description: '', city: '', salary: '', tags: '',
    lat: '', lng: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSave = async () => {
    if (!form.title || !form.company || !form.description) {
      setError('Заполните обязательные поля')
      return
    }
    setSaving(true)
    try {
      const body = {
        title: form.title,
        company: form.company,
        description: form.description,
        city: form.city,
        salary: form.salary ? Number(form.salary) : undefined,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      }
      if (form.lat && form.lng) {
        body.coordinates = { lat: Number(form.lat), lng: Number(form.lng) }
      }
      await api.post('/vacancies', body)
      navigate('/app/feed')
    } catch (e) {
      setError(e.response?.data?.error || 'Ошибка')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="px-4 py-20">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-indigo-600 mb-4">← Назад</button>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h1 className="text-xl font-bold text-gray-800 mb-5">➕ Новая вакансия</h1>
        {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
        <div className="space-y-4">
          {[
            { key: 'title', label: 'Должность *', placeholder: 'Frontend Developer' },
            { key: 'company', label: 'Компания *', placeholder: 'ООО "Пример"' },
            { key: 'city', label: 'Город', placeholder: 'Бишкек' },
            { key: 'salary', label: 'Зарплата (KGS)', placeholder: '80000', type: 'number' },
            { key: 'tags', label: 'Теги (через запятую)', placeholder: 'React, Node.js' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm text-gray-600 mb-1">{f.label}</label>
              <input
                type={f.type || 'text'}
                value={form[f.key]}
                onChange={e => setForm({...form, [f.key]: e.target.value})}
                placeholder={f.placeholder}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          ))}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Описание *</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              placeholder="Опишите вакансию подробно..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Широта (необяз.)</label>
              <input type="number" step="any" value={form.lat} onChange={e => setForm({...form, lat: e.target.value})}
                placeholder="42.87" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Долгота (необяз.)</label>
              <input type="number" step="any" value={form.lng} onChange={e => setForm({...form, lng: e.target.value})}
                placeholder="74.59" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? 'Публикуем...' : 'Опубликовать'}
          </button>
          <button onClick={() => navigate(-1)} className="btn-secondary">Отмена</button>
        </div>
      </div>
    </div>
  )
}
