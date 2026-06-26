import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { AlertCircle, User } from 'lucide-react'
import { Container, Button, Card, Field, Input, cx } from '../../components/ui'
import { useCustomer } from '../../context/CustomerAuthProvider'
import { useToast } from '../../context/ToastProvider'

export default function CustomerLogin() {
  const { signIn, signUp } = useCustomer()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [mode, setMode] = useState('login') // login | signup
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const dest = location.state?.from || '/conta'

  const submit = async (e) => {
    e.preventDefault()
    setError(null); setLoading(true)
    try {
      if (mode === 'signup') { await signUp({ nome, email, senha }); toast.show('Conta criada. Bem-vindo!') }
      else { await signIn(email, senha); toast.show('Login feito!') }
      navigate(dest, { replace: true })
    } catch (err) {
      setError(err?.message || 'Não foi possível continuar.')
    } finally { setLoading(false) }
  }

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-sm p-6">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent)]/15 text-[var(--color-accent)]"><User className="h-5 w-5" /></span>
          <div>
            <h1 className="font-[Archivo] text-xl font-bold uppercase">{mode === 'login' ? 'Entrar' : 'Criar conta'}</h1>
            <p className="text-xs text-[var(--color-muted)]">Acompanhe seus pedidos na Pisada.</p>
          </div>
        </div>

        <div className="mb-5 flex rounded-xl border border-[var(--color-line)] p-1 text-sm">
          {[['login', 'Entrar'], ['signup', 'Cadastrar']].map(([m, l]) => (
            <button key={m} onClick={() => { setMode(m); setError(null) }}
              className={cx('flex-1 rounded-lg py-2 transition-colors', mode === m ? 'bg-[var(--color-accent)] text-white' : 'text-[var(--color-muted)]')}>
              {l}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'signup' && <Field label="Nome"><Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" /></Field>}
          <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="email" /></Field>
          <Field label="Senha"><Input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></Field>
          {error && <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</div>}
          <Button type="submit" className="w-full" size="lg" loading={loading}>{mode === 'login' ? 'Entrar' : 'Criar conta'}</Button>
        </form>

        <Link to="/produtos" className="mt-4 block text-center text-xs text-[var(--color-muted)] hover:text-[var(--color-text)]">Continuar comprando</Link>
      </Card>
    </Container>
  )
}
