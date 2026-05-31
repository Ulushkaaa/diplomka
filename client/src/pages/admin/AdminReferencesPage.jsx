import { useEffect, useState } from 'react'
import api from '../../api'

const TYPES = [
  { value: 'city', label: 'Города' },
  { value: 'skill', label: 'Навыки' },
  { value: 'category', label: 'Категории' },
  { value: 'specialization', label: 'Специализации' },
  { value: 'employment_type', label: 'Тип занятости' },
  { value: 'schedule', label: 'Графики' },
]

const emptyForm = { type: 'city', label: '', value: '', sortOrder: 0, isActive: true }

export default function AdminReferencesPage() {
  const [type, setType] = useState('city')
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api.get('/admin/references', { params: { type } })
      .then(r => setItems(r.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [type])

  const resetForm = () => {
    setForm({ ...emptyForm, type })
    setEditingId(null)
  }

  const save = async (e) => {
    e.preventDefault()
    try {
      if (editingId) await api.patch(`/admin/references/${editingId}`, form)
      else await api.post('/admin/references', form)
      resetForm()
      load()
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка')
    }
  }

  const startEdit = (item) => {
    setEditingId(item._id)
    setForm({
      type: item.type,
      label: item.label,
      value: item.value,
      sortOrder: item.sortOrder || 0,
      isActive: item.isActive !== false,
    })
  }

  const remove = async (id) => {
    if (!confirm('Удалить запись?')) return
    await api.delete(`/admin/references/${id}`)
    load()
  }

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-1">Category Management</h1>
      <p className="text-xs text-gray-500 mb-4">Города, навыки, категории, специализации, типы занятости, графики</p>

      <div className="flex flex-wrap gap-2 mb-4">
        {TYPES.map(t => (
          <button
            key={t.value}
            type="button"
            onClick={() => { setType(t.value); resetForm() }}
            className={`text-xs px-3 py-1.5 rounded-lg border ${type === t.value ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-gray-200 text-gray-600'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {loading ? (
            <p className="p-4 text-gray-500 text-sm">Загрузка...</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="text-left px-4 py-2">Label</th>
                  <th className="text-left px-4 py-2">Value</th>
                  <th className="text-left px-4 py-2">Order</th>
                  <th className="text-right px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item._id} className="border-t border-gray-100">
                    <td className="px-4 py-2">{item.label}</td>
                    <td className="px-4 py-2 text-gray-500">{item.value}</td>
                    <td className="px-4 py-2">{item.sortOrder}</td>
                    <td className="px-4 py-2 text-right">
                      <button type="button" onClick={() => startEdit(item)} className="text-xs text-indigo-600 mr-2">Edit</button>
                      <button type="button" onClick={() => remove(item._id)} className="text-xs text-red-600">Del</button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Пусто</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <form onSubmit={save} className="bg-white border border-gray-200 rounded-xl p-4 h-fit space-y-3">
          <h2 className="text-sm font-semibold text-gray-800">{editingId ? 'Редактировать' : 'Добавить'}</h2>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Тип</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Label</label>
            <input required value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Value (slug)</label>
            <input required value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Sort order</label>
            <input type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: Number(e.target.value) })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-600">
            <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} />
            Active
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary text-sm flex-1">{editingId ? 'Сохранить' : 'Создать'}</button>
            {editingId && <button type="button" onClick={resetForm} className="btn-secondary text-sm">Отмена</button>}
          </div>
        </form>
      </div>
    </div>
  )
}
