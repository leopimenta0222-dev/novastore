import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Search, Heart, ShoppingBag, Menu, X } from 'lucide-react'
import { cx } from './ui'
import { useCart } from '../context/CartProvider'
import { useFavorites } from '../context/FavoritesProvider'

const CATS = ['Corrida', 'Casual', 'Basquete', 'Skate']

export default function StoreHeader() {
  const { count } = useCart()
  const { count: favCount } = useFavorites()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll(); window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  const submitSearch = (e) => {
    e.preventDefault()
    navigate(`/produtos?busca=${encodeURIComponent(q)}`)
  }

  return (
    <header className={cx('sticky top-0 z-40 transition-colors', scrolled ? 'border-b border-[var(--color-line)] bg-[var(--color-ink)]/90 backdrop-blur-md' : 'bg-[var(--color-ink)]')}>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3.5 sm:px-8">
        <button className="md:hidden text-[var(--color-muted)]" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link to="/" className="font-[Archivo] text-xl font-black uppercase italic tracking-tight">
          PISADA
        </Link>

        <nav className="ml-4 hidden items-center gap-6 md:flex">
          <Link to="/produtos" className="text-sm text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]">Tênis</Link>
          {CATS.map((c) => (
            <Link key={c} to={`/produtos?categoria=${c}`} className="text-sm text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]">{c}</Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="relative ml-auto hidden w-56 lg:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-faint)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar tênis…"
            className="h-10 w-full rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] pl-9 pr-4 text-sm placeholder:text-[var(--color-faint)] focus:border-[var(--color-accent)] focus:outline-none" />
        </form>

        <div className="ml-auto flex items-center gap-1 lg:ml-3">
          <Link to="/favoritos" className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]" aria-label="Favoritos">
            <Heart className="h-5 w-5" />
            {favCount > 0 && <Badge>{favCount}</Badge>}
          </Link>
          <Link to="/carrinho" className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]" aria-label="Carrinho">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <Badge>{count}</Badge>}
          </Link>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--color-line)] bg-[var(--color-ink)] md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-5 py-3">
            <Link to="/produtos" className="py-2.5 text-sm text-[var(--color-muted)]">Todos os tênis</Link>
            {CATS.map((c) => <Link key={c} to={`/produtos?categoria=${c}`} className="py-2.5 text-sm text-[var(--color-muted)]">{c}</Link>)}
          </nav>
        </div>
      )}
    </header>
  )
}

function Badge({ children }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[10px] font-bold text-white">
      {children}
    </span>
  )
}
