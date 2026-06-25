import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { ArrowLeft, AlertCircle } from 'lucide-react'
import { Button, Field, Input } from '../../components/ui'
import { useAuth } from '../../context/AuthProvider'
import { isSupabaseConfigured } from '../../lib/supabase'

export default function Login() {
  const { signIn, session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState(isSupabaseConfigured ? '' : 'dono@pisada.com')
  const [password, setPassword] = useState(isSupabaseConfigured ? '' : 'pisada123')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => { if (session) navigate('/painel', { replace: true }) }, [session, navigate])

  const submit = async (e) => {
    e.preventDefault(); setError(null); setLoading(true)
    try {
      await signIn(email, password)
      navigate(location.state?.from || '/painel', { replace: true })
    } catch (err) { setError(err?.message || 'Não foi possível entrar.') } finally { setLoading(false) }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 inline-flex items-center gap-1.5 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]"><ArrowLeft className="h-4 w-4" /> Voltar à loja</Link>
        <div className="mb-2 font-[Archivo] text-2xl font-black uppercase italic">PISADA <span className="text-[var(--color-accent)]">admin</span></div>
        <h1 className="font-[Archivo] text-3xl font-bold uppercase">Área do lojista</h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">Entre para gerenciar a loja.</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></Field>
          <Field label="Senha"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></Field>
          {error && <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</div>}
          <Button type="submit" className="w-full" size="lg" loading={loading}>Entrar</Button>
        </form>

        {!isSupabaseConfigured && (
          <p className="mt-6 rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] p-3 text-center text-xs text-[var(--color-muted)]">
            Modo demo — login já preenchido.<br /><span className="text-[var(--color-faint)]">dono@pisada.com / pisada123</span>
          </p>
        )}
      </div>
    </div>
  )
}
