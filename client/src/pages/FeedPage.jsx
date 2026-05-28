// client/src/pages/FeedPage.jsx
import { useEffect, useMemo, useState } from 'react'
import api from '../api'
import VacancyCard from '../components/VacancyCard'
import useAuthStore from '../store/authStore'
import { Link, useSearchParams } from 'react-router-dom'

function parseCsv(value) {
  return String(value || '').split(',').map(s => s.trim()).filter(Boolean)
}

function toCsv(list) {
  return (list || []).filter(Boolean).join(',')
}

export default function FeedPage() {
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 20 })
  const [filterMeta, setFilterMeta] = useState(null)
  const user = useAuthStore(s => s.user)
  const [searchParams, setSearchParams] = useSearchParams()

  const state = useMemo(() => {
    const sp = Object.fromEntries(searchParams.entries())
    return {
      q: sp.q || '',
      city: sp.city || '',
      tag: sp.tag || '',
      salaryFrom: sp.salaryFrom || '',
      salaryTo: sp.salaryTo || '',
      salaryNegotiable: sp.salaryNegotiable === 'true',
      salaryNotSpecified: sp.salaryNotSpecified === 'true',
      experience: parseCsv(sp.experience),
      employmentType: parseCsv(sp.employmentType),
      workFormat: parseCsv(sp.workFormat),
      schedule: parseCsv(sp.schedule),
      seniority: parseCsv(sp.seniority),
      companySize: parseCsv(sp.companySize),
      urgentHiring: sp.urgentHiring === 'true',
      relocation: sp.relocation === 'true',
      visaSponsorship: sp.visaSponsorship === 'true',
      publishedWithin: sp.publishedWithin || '',
      sort: sp.sort || 'newest',
      page: Math.max(1, Number(sp.page) || 1),
    }
  }, [searchParams])

  const load = async () => {
    setLoading(true)
    try {
      const params = {
        ...Object.fromEntries(searchParams.entries()),
        page: state.page,
        limit: 20,
      }
      const res = await api.get('/vacancies', { params })
      setVacancies(res.data?.data || [])
      setPagination(res.data?.pagination || { page: 1, pages: 1, total: 0, limit: 20 })
    } catch {
      setVacancies([])
      setPagination({ page: 1, pages: 1, total: 0, limit: 20 })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    api.get('/vacancies/meta/filters').then(r => setFilterMeta(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    load()
  }, [searchParams])

  const selectedChips = useMemo(() => {
    const chips = []
    if (state.q) chips.push({ key: 'q', label: `Поиск: ${state.q}` })
    if (state.city) chips.push({ key: 'city', label: `Город: ${state.city}` })
    if (state.tag) chips.push({ key: 'tag', label: `Навыки: ${state.tag}` })
    if (state.salaryFrom) chips.push({ key: 'salaryFrom', label: `ЗП от: ${state.salaryFrom}` })
    if (state.salaryTo) chips.push({ key: 'salaryTo', label: `ЗП до: ${state.salaryTo}` })
    if (state.salaryNegotiable) chips.push({ key: 'salaryNegotiable', label: 'ЗП: договорная' })
    if (state.salaryNotSpecified) chips.push({ key: 'salaryNotSpecified', label: 'ЗП: не указана' })
    for (const v of state.experience) chips.push({ key: `experience:${v}`, label: `Опыт: ${v}` })
    for (const v of state.employmentType) chips.push({ key: `employmentType:${v}`, label: `Занятость: ${v}` })
    for (const v of state.workFormat) chips.push({ key: `workFormat:${v}`, label: `Формат: ${v}` })
    for (const v of state.schedule) chips.push({ key: `schedule:${v}`, label: `График: ${v}` })
    for (const v of state.seniority) chips.push({ key: `seniority:${v}`, label: `Уровень: ${v}` })
    for (const v of state.companySize) chips.push({ key: `companySize:${v}`, label: `Компания: ${v}` })
    if (state.publishedWithin) chips.push({ key: 'publishedWithin', label: `Дата: ${state.publishedWithin}` })
    if (state.urgentHiring) chips.push({ key: 'urgentHiring', label: 'Срочный найм' })
    if (state.relocation) chips.push({ key: 'relocation', label: 'Релокация' })
    if (state.visaSponsorship) chips.push({ key: 'visaSponsorship', label: 'Виза' })
    if (state.sort && state.sort !== 'newest') chips.push({ key: 'sort', label: `Сорт: ${state.sort}` })
    return chips
  }, [state])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value === '' || value == null || value === false) next.delete(key)
    else next.set(key, String(value))
    if (key !== 'page') next.delete('page')
    setSearchParams(next)
  }

  const toggleMulti = (key, value) => {
    const cur = new Set(parseCsv(searchParams.get(key)))
    if (cur.has(value)) cur.delete(value)
    else cur.add(value)
    updateParam(key, toCsv([...cur]))
  }

  const resetAll = () => setSearchParams({})

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-800">Вакансии</h1>
        {user?.role === 'employer' && (
          <Link to="/app/employer/vacancy/new" className="btn-primary text-sm">+ Добавить</Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4 items-start">
        {/* Filters sidebar */}
        <aside className="bg-white rounded-xl border border-gray-100 p-4 lg:sticky lg:top-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-800">Фильтры</h2>
            <button onClick={resetAll} className="text-xs text-gray-500 hover:text-indigo-600">Сброс</button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Поиск</label>
              <input
                value={state.q}
                onChange={e => updateParam('q', e.target.value)}
                placeholder="Должность, компания, навык..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Город</label>
              <input
                value={state.city}
                onChange={e => updateParam('city', e.target.value)}
                placeholder="Например: Бишкек"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Навыки (через запятую)</label>
              <input
                value={state.tag}
                onChange={e => updateParam('tag', e.target.value)}
                placeholder="React, Python..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-gray-500 mb-1">ЗП от</label>
                <input
                  type="number"
                  value={state.salaryFrom}
                  onChange={e => updateParam('salaryFrom', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">ЗП до</label>
                <input
                  type="number"
                  value={state.salaryTo}
                  onChange={e => updateParam('salaryTo', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <label className="flex items-center gap-2 text-xs text-gray-600">
                <input type="checkbox" checked={state.salaryNegotiable} onChange={e => updateParam('salaryNegotiable', e.target.checked ? 'true' : '')} />
                Договорная
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-600">
                <input type="checkbox" checked={state.salaryNotSpecified} onChange={e => updateParam('salaryNotSpecified', e.target.checked ? 'true' : '')} />
                Не указана
              </label>
            </div>

            {/* Advanced multi-select blocks */}
            {filterMeta && (
              <>
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Опыт</p>
                  <div className="space-y-1">
                    {filterMeta.experience.map(o => (
                      <label key={o.value} className="flex items-center gap-2 text-xs text-gray-600">
                        <input type="checkbox" checked={state.experience.includes(o.value)} onChange={() => toggleMulti('experience', o.value)} />
                        {o.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Занятость</p>
                  <div className="space-y-1">
                    {filterMeta.employmentType.map(o => (
                      <label key={o.value} className="flex items-center gap-2 text-xs text-gray-600">
                        <input type="checkbox" checked={state.employmentType.includes(o.value)} onChange={() => toggleMulti('employmentType', o.value)} />
                        {o.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Формат</p>
                  <div className="space-y-1">
                    {filterMeta.workFormat.map(o => (
                      <label key={o.value} className="flex items-center gap-2 text-xs text-gray-600">
                        <input type="checkbox" checked={state.workFormat.includes(o.value)} onChange={() => toggleMulti('workFormat', o.value)} />
                        {o.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">График</p>
                  <div className="space-y-1">
                    {filterMeta.schedule.map(o => (
                      <label key={o.value} className="flex items-center gap-2 text-xs text-gray-600">
                        <input type="checkbox" checked={state.schedule.includes(o.value)} onChange={() => toggleMulti('schedule', o.value)} />
                        {o.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Уровень</p>
                  <div className="space-y-1">
                    {filterMeta.seniority.map(o => (
                      <label key={o.value} className="flex items-center gap-2 text-xs text-gray-600">
                        <input type="checkbox" checked={state.seniority.includes(o.value)} onChange={() => toggleMulti('seniority', o.value)} />
                        {o.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Размер компании</p>
                  <div className="space-y-1">
                    {filterMeta.companySize.map(o => (
                      <label key={o.value} className="flex items-center gap-2 text-xs text-gray-600">
                        <input type="checkbox" checked={state.companySize.includes(o.value)} onChange={() => toggleMulti('companySize', o.value)} />
                        {o.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Публикация</p>
                  <select
                    value={state.publishedWithin}
                    onChange={e => updateParam('publishedWithin', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    <option value="">Любая дата</option>
                    {filterMeta.publishedWithin.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Дополнительно</p>
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-xs text-gray-600">
                      <input type="checkbox" checked={state.urgentHiring} onChange={e => updateParam('urgentHiring', e.target.checked ? 'true' : '')} />
                      Срочный найм
                    </label>
                    <label className="flex items-center gap-2 text-xs text-gray-600">
                      <input type="checkbox" checked={state.relocation} onChange={e => updateParam('relocation', e.target.checked ? 'true' : '')} />
                      Релокация
                    </label>
                    <label className="flex items-center gap-2 text-xs text-gray-600">
                      <input type="checkbox" checked={state.visaSponsorship} onChange={e => updateParam('visaSponsorship', e.target.checked ? 'true' : '')} />
                      Виза / спонсорство
                    </label>
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Results */}
        <section>
          <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {selectedChips.length ? selectedChips.map(chip => (
                  <button
                    key={chip.key}
                    onClick={() => {
                      if (chip.key.includes(':')) {
                        const [k, v] = chip.key.split(':')
                        toggleMulti(k, v)
                        return
                      }
                      updateParam(chip.key, '')
                    }}
                    className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-700 px-2 py-1 rounded-full border border-gray-200"
                    title="Убрать фильтр"
                  >
                    {chip.label} ✕
                  </button>
                )) : (
                  <span className="text-xs text-gray-400">Фильтры не выбраны</span>
                )}
              </div>

              {filterMeta && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Сортировка</span>
                  <select
                    value={state.sort}
                    onChange={e => updateParam('sort', e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    {filterMeta.sort.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center text-gray-400 py-10">Загрузка...</div>
          ) : vacancies.length === 0 ? (
            <div className="text-center text-gray-400 py-10">Вакансий не найдено</div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {vacancies.map(v => <VacancyCard key={v._id} vacancy={v} />)}
              </div>

              <div className="flex items-center justify-between mt-5">
                <p className="text-xs text-gray-500">
                  Найдено: {pagination.total} · Страница {pagination.page} из {pagination.pages}
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => updateParam('page', pagination.page - 1)}
                    className="btn-secondary text-sm disabled:opacity-50"
                  >
                    ← Назад
                  </button>
                  <button
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => updateParam('page', pagination.page + 1)}
                    className="btn-secondary text-sm disabled:opacity-50"
                  >
                    Вперёд →
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
