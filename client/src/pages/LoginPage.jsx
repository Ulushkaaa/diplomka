// client/src/pages/LoginPage.jsx
import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'
import useAuthStore from '../store/authStore'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()
  const googleButtonRef = useRef(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login(data.token, data.user)
      navigate(data.user?.role === 'admin' ? '/admin/dashboard' : '/app/feed')
    } catch (e) {
      setError(e.response?.data?.error || 'Ошибка входа')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || !window.google || !googleButtonRef.current) return

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        setError('')
        setGoogleLoading(true)
        try {
          const { data } = await api.post('/auth/google', { idToken: response.credential })
          login(data.token, data.user)
          navigate(data.user?.role === 'admin' ? '/admin/dashboard' : '/app/feed')
        } catch (e) {
          setError(e.response?.data?.error || 'Ошибка входа через Google')
        } finally {
          setGoogleLoading(false)
        }
      },
    })

    googleButtonRef.current.innerHTML = ''
    window.google.accounts.id.renderButton(googleButtonRef.current, {
      theme: 'outline',
      size: 'large',
      width: 320,
      text: 'signin_with',
      shape: 'pill',
    })
  }, [login, navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-2xl font-bold text-indigo-600 mb-1">РАБОТА KG</div>
        <h1 className="text-xl font-semibold text-gray-800 mb-6">Вход</h1>
        {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Email</label>
            <input
              type="email" required
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="aidan@mail.com"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Пароль</label>
            <input
              type="password" required
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="pass1234"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? 'Входим...' : 'Войти'}
          </button>
        </form>
        <div className="my-4 flex items-center gap-2">
          <div className="h-px bg-gray-200 flex-1" />
          <span className="text-xs text-gray-400">или</span>
          <div className="h-px bg-gray-200 flex-1" />
        </div>
        {import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
          <div className="flex justify-center">
            <div ref={googleButtonRef} />
          </div>
        ) : (
          <p className="text-xs text-center text-gray-400">Google вход временно недоступен</p>
        )}
        {googleLoading && <p className="text-xs text-center text-gray-400 mt-2">Проверяем Google аккаунт...</p>}
        <p className="text-sm text-center text-gray-500 mt-4">
          Нет аккаунта? <Link to="/register" className="text-indigo-600 hover:underline">Регистрация</Link>
        </p>
        <p className="text-xs text-center text-gray-400 mt-2">
          <Link to="/teaser" className="hover:underline">← На главную</Link>
        </p>
      </div>
    </div>
  )
}
