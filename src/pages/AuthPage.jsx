import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function AuthPage() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage(error.message)
      } else {
        navigate('/dashboard')
      }
      setLoading(false)
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    // If email confirmation is disabled, create profile right away.
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: name,
      })
    }

    setMessage('Account created. You can now log in.')
    setIsLogin(true)
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">PathPilot</h1>
        <p className="mt-1 text-sm text-slate-600">
          Build your personalized career roadmap.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Full name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          )}

          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button
            className="w-full rounded-md bg-slate-900 py-2 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
            type="submit"
          >
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign up'}
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-slate-700">{message}</p>}

        <div className="mt-4 text-sm text-slate-600">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            className="text-indigo-600 hover:text-indigo-500"
            onClick={() => setIsLogin((value) => !value)}
            type="button"
          >
            {isLogin ? 'Sign up' : 'Login'}
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          After login, go to{' '}
          <Link className="text-indigo-600 hover:text-indigo-500" to="/dashboard">
            Dashboard
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

export default AuthPage
