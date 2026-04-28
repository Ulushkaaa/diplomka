// client/src/components/VacancyCard.jsx
import { useNavigate } from 'react-router-dom'

export default function VacancyCard({ vacancy, blurred = false }) {
  const navigate = useNavigate()

  return (
    <div
      className="bg-white rounded-xl p-4 card-hover cursor-pointer border border-gray-100 fade-in"
      onClick={() => !blurred && navigate(`/app/vacancies/${vacancy._id}`)}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <h3 className="font-semibold text-gray-900 text-base">{vacancy.title}</h3>
          <p className="text-sm text-gray-500">{vacancy.company}</p>
        </div>
        <div className={`text-right shrink-0 ${blurred ? 'blur-sm select-none' : ''}`}>
          {vacancy.salary && (
            <span className="text-indigo-600 font-semibold text-sm">
              {vacancy.salary.toLocaleString()} KGS
            </span>
          )}
        </div>
      </div>

      <div className={`text-sm text-gray-600 mb-3 line-clamp-2 ${blurred ? 'blur-sm select-none' : ''}`}>
        {vacancy.description}
      </div>

      <div className="flex flex-wrap gap-1 mb-2">
        {vacancy.tags?.map(tag => (
          <span key={tag} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
            {tag}
          </span>
        ))}
      </div>

      {vacancy.city && (
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <span>📍</span>
          <span>{vacancy.city}</span>
        </div>
      )}

      {blurred && (
        <div className="mt-3 text-center">
          <span className="text-xs text-indigo-500 font-medium">🔒 Войдите для просмотра</span>
        </div>
      )}
    </div>
  )
}
