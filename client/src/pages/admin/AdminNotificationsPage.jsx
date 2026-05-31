import { useEffect, useState } from 'react'
import api from '../../api'

const empty = { type: 'system', title: '', body: '', audience: 'all', status: 'draft' }

export default function AdminNotificationsPage() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api.get('/admin/notifications').then(r => setItems(r.data || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault()
    try {
      if (editingId) await api.patch(`/admin/notifications/${editingId}`, form)
      else await api.post('/admin/notifications', form)
      setForm(empty)
      setEditingId(null)
      load()
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка')
    }
  }

  const markSent = async (id) => {
    await api.patch(`/admin/notifications/${id}`, { status: 'sent', sentAt: new Date().toISOString() })
    load()
  }

  const startEdit = (n) => {
    setEditingId(n._id)
    setForm({
      type: n.type,
      title: n.title,
      body: n.body,
      audience: n.audience,
      status: n.status,
    })
  }

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-1">Notifications Center</h1>
      <p className="text-xs text-gray-500 mb-4">Email / system / announcements</p>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        <div className="space-y-2">
          {loading ? (
            <p className="text-gray-500 text-sm">Загрузка...</p>
          ) : items.map(n => (
            <div key={n._id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-medium text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{n.type} · {n.audience} · {n.status}</p>
                  <p className="text-sm text-gray-600 mt-2">{n.body}</p>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button type="button" onClick={() => startEdit(n)} className="text-xs text-indigo-600">Edit</button>
                  {n.status !== 'sent' && (
                    <button type="button" onClick={() => markSent(n._id)} className="text-xs text-green-700">Send</button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!loading && items.length === 0 && <p className="text-gray-400 text-sm">Нет уведомлений</p>}
        </div>

        <form onSubmit={save} className="bg-white border border-gray-200 rounded-xl p-4 h-fit space-y-3">
          <h2 className="text-sm font-semibold">{editingId ? 'Редактировать' : 'Новое уведомление'}</h2>
          <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="system">system</option>
            <option value="email">email</option>
            <option value="announcement">announcement</option>
          </select>
          <input required placeholder="Заголовок" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          <textarea required rows={4} placeholder="Текст" value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none" />
          <select value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="all">all</option>
            <option value="candidates">candidates</option>
            <option value="employers">employers</option>
            <option value="admins">admins</option>
          </select>
          <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="draft">draft</option>
            <option value="scheduled">scheduled</option>
            <option value="sent">sent</option>
          </select>
          <button type="submit" className="btn-primary w-full text-sm">{editingId ? 'Сохранить' : 'Создать'}</button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(empty) }} className="btn-secondary w-full text-sm">Отмена</button>
          )}
        </form>
      </div>
    </div>
  )
}
