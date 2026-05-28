import { useEffect, useState } from 'react'
import api from '../../api'

function Stat({ label, value }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-2xl font-semibold text-gray-900 mt-1">{value}</p>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.error || 'Ошибка'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-gray-500">Загрузка...</div>
  if (error) return <div className="text-red-600">{error}</div>
  if (!data) return null

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-4">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Total users" value={data.totals.totalUsers} />
        <Stat label="Employers" value={data.totals.employers} />
        <Stat label="Candidates" value={data.totals.candidates} />
        <Stat label="Active vacancies" value={data.totals.activeVacancies} />
        <Stat label="Applications" value={data.totals.applications} />
        <Stat label="Pending moderation" value={data.totals.pendingModeration} />
        <Stat label="Paid placements" value={data.totals.paidPlacements} />
        <Stat label="New users (7d)" value={data.growth.newUsers} />
      </div>
    </div>
  )
}

