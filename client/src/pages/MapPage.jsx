// client/src/pages/MapPage.jsx
import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix default marker icon for Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export default function MapPage() {
  const [vacancies, setVacancies] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/vacancies', { params: { limit: 200 } }).then(r => {
      const list = r.data?.data || []
      setVacancies(list.filter(v => v.coordinates?.lat && v.coordinates?.lng))
    }).catch(() => {})
  }, [])

  return (
    <div className="h-[calc(100vh-64px)] md:h-[calc(100vh-56px)] flex flex-col">
      <div className="px-4 py-3 bg-white border-b border-gray-100">
        <h1 className="font-bold text-gray-800">🗺️ Карта вакансий</h1>
        <p className="text-xs text-gray-400">{vacancies.length} вакансий на карте</p>
      </div>
      <div className="flex-1">
        <MapContainer
          center={[41.3, 75.8]}
          zoom={6}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
          {vacancies.map(v => (
            <Marker key={v._id} position={[v.coordinates.lat, v.coordinates.lng]}>
              <Popup>
                <div className="min-w-[160px]">
                  <p className="font-semibold text-sm">{v.title}</p>
                  <p className="text-xs text-gray-500">{v.company}</p>
                  {v.salary && <p className="text-xs text-indigo-600 font-medium">{v.salary.toLocaleString()} KGS</p>}
                  <button
                    onClick={() => navigate(`/app/vacancies/${v._id}`)}
                    className="mt-2 text-xs text-indigo-600 underline"
                  >
                    Открыть вакансию →
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
