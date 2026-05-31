import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../api'
import { useAdmin } from '../../context/AdminContext'

export default function AdminUserDetailPage() {
  const { id } = useParams()
  const { can } = useAdmin()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    api.get(`/admin/users/${id}/activity`)
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.error || 'Ошибка'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const act = async (action) => {
    try {
      if (action === 'softDelete') await api.delete(`/admin/users/${id}`)
      else await api.patch(`/admin/users/${id}/${action}`)
      load()
    } catch (e) {
      alert(e.response?.data?.error || 'Ошибка')
    }
  }

  if (loading) return <div className="text-gray-500">Загрузка...</div>
  if (error) return <div className="text-red-600">{error}</div>
  if (!data?.user) return null

  const u = data.user

  return (
    <div>
      <Link to="/admin/users" className="text-sm text-gray-500 hover:text-indigo-600">← К списку</Link>
      <div className="mt-3 bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{u.name}</h1>
            <p className="text-sm text-gray-500">{u.email}</p>
            <p className="text-xs text-gray-400 mt-2">
              Роль: {u.role}
              {u.adminRole ? ` · ${u.adminRole}` : ''}
              {u.city ? ` · ${u.city}` : ''}
            </p>
            <p className="text-xs mt-1">
              {u.banned ? '⛔ BANNED' : '✅ Active'}
              {' · '}
              {u.verified ? 'Verified' : 'Not verified'}
              {u.deletedAt ? ' · DELETED' : ''}
            </p>
          </div>
          {can('users.ban') && (
            <div className="flex gap-2 flex-wrap">
              {!u.banned ? (
                <button type="button" onClick={() => act('ban')} className="text-xs bg-red-50 text-red-700 px-3 py-1.5 rounded-lg">Ban</button>
              ) : (
                <button type="button" onClick={() => act('unban')} className="text-xs bg-gray-100 px-3 py-1.5 rounded-lg">Unban</button>
              )}
              {!u.verified && can('users.verify') && (
                <button type="button" onClick={() => act('verify')} className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg">Verify</button>
              )}
              <button type="button" onClick={() => act('softDelete')} className="text-xs bg-gray-50 px-3 py-1.5 rounded-lg">Soft delete</button>
            </div>
          )}
        </div>
        {u.skills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {u.skills.map(s => (
              <span key={s} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">{s}</span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-gray-200 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">История откликов</h2>
          {data.applications?.length ? (
            <ul className="space-y-2 text-sm">
              {data.applications.map(a => (
                <li key={a._id} className="border-b border-gray-50 pb-2">
                  <p className="font-medium text-gray-800">{a.vacancy?.title || 'Вакансия'}</p>
                  <p className="text-xs text-gray-500">{a.status} · {new Date(a.createdAt).toLocaleDateString('ru')}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-gray-400">Нет откликов</p>
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Audit / активность</h2>
          {data.audit?.length ? (
            <ul className="space-y-2 text-xs max-h-64 overflow-y-auto">
              {data.audit.map(a => (
                <li key={a._id} className="text-gray-600">
                  <span className="text-gray-400">{new Date(a.createdAt).toLocaleString('ru')}</span>
                  {' · '}
                  <span className="font-medium">{a.action}</span>
                  {' · '}
                  {a.entity}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-gray-400">Нет записей</p>
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-4 lg:col-span-2">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Жалобы от пользователя</h2>
          {data.reports?.length ? (
            <ul className="space-y-2 text-sm">
              {data.reports.map(r => (
                <li key={r._id} className="flex justify-between gap-2">
                  <span>{r.reason} — {r.targetType}</span>
                  <span className="text-xs text-gray-500">{r.status}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-gray-400">Жалоб нет</p>
          )}
        </section>
      </div>
    </div>
  )
}
