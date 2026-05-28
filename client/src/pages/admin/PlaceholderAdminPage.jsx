export default function PlaceholderAdminPage({ title }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
      <p className="text-sm text-gray-500 mt-2">Раздел в разработке. API на бэкенде уже добавлены, можно подключать UI.</p>
    </div>
  )
}

