import { useState } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import { Package, ClipboardList, Store, LogOut, Menu, X, BarChart3 } from 'lucide-react'
import { cx } from './ui'
import { useAuth } from '../context/AuthProvider'
import { isSupabaseConfigured } from '../lib/supabase'

const LINKS = [
  { to: '/painel', label: 'Visão geral', icon: BarChart3, end: true },
  { to: '/painel/pedidos', label: 'Pedidos', icon: ClipboardList },
  { to: '/painel/produtos', label: 'Produtos', icon: Package },
]

export default function OwnerLayout() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const logout = async () => { await signOut(); navigate('/painel/login') }

  const Body = (
    <div className="flex h-full flex-col">
      <Link to="/painel" className="px-6 py-6 font-[Archivo] text-lg font-black uppercase italic">PISADA <span className="text-[var(--color-accent)]">admin</span></Link>
      <nav className="flex-1 space-y-1 px-3">
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
            className={({ isActive }) => cx('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              isActive ? 'bg-[var(--color-accent)] text-white' : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]')}>
            <Icon className="h-[18px] w-[18px]" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-[var(--color-line)] px-3 py-4">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]"><Store className="h-[18px] w-[18px]" /> Ver loja</a>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--color-muted)] hover:bg-red-500/10 hover:text-red-400"><LogOut className="h-[18px] w-[18px]" /> Sair</button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="hidden border-r border-[var(--color-line)] bg-[var(--color-surface)] lg:block">{Body}</aside>
      <div className="flex items-center justify-between border-b border-[var(--color-line)] bg-[var(--color-surface)] px-5 py-4 lg:hidden">
        <span className="font-[Archivo] text-lg font-black uppercase italic">PISADA admin</span>
        <button onClick={() => setOpen(true)} aria-label="Menu"><Menu className="h-6 w-6" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 border-r border-[var(--color-line)] bg-[var(--color-surface)]">
            <button onClick={() => setOpen(false)} className="absolute right-4 top-5 text-[var(--color-muted)]" aria-label="Fechar"><X className="h-5 w-5" /></button>
            {Body}
          </aside>
        </div>
      )}
      <div className="flex min-h-screen flex-col">
        {!isSupabaseConfigured && <div className="bg-[var(--color-accent)]/10 px-5 py-1.5 text-center text-xs text-[var(--color-accent)] sm:px-8">Modo demonstração — dados de exemplo salvos no seu navegador.</div>}
        <main className="flex-1 px-5 py-8 sm:px-8"><Outlet /></main>
      </div>
    </div>
  )
}
