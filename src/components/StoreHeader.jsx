import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart, ShoppingBag, User, Menu, X } from 'lucide-react'
import { cx } from './ui'
import SearchAutocomplete from './SearchAutocomplete'
import LangSwitch from './LangSwitch'
import { useCart } from '../context/CartProvider'
import { useFavorites } from '../context/FavoritesProvider'
import { useCustomer } from '../context/CustomerAuthProvider'
import { useLang } from '../context/LangProvider'
import { categoryLabel } from '../lib/translations'

const CATS = ['Corrida', 'Casual', 'Basquete', 'Skate']

export default function StoreHeader() {
  const { count } = useCart()
  const { count: favCount } = useFavorites()
  const { customer } = useCustomer()
  const { lang, t } = useLang()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll(); window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [pathname])

  return (
    <header className={cx('sticky top-0 z-40 transition-colors', scrolled ? 'border-b border-[var(--color-line)] bg-[var(--color-ink)]/90 backdrop-blur-md' : 'bg-[var(--color-ink)]')}>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3.5 sm:px-8">
        <button className="md:hidden text-[var(--color-muted)]" onClick={() => setOpen((v) => !v)} aria-label={t('nav.menu')}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link to="/" className="font-[Archivo] text-xl font-black uppercase italic tracking-tight">PISADA</Link>

        <nav className="ml-4 hidden items-center gap-6 md:flex">
          <Link to="/produtos" className="text-sm text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]">{t('nav.sneakers')}</Link>
          {CATS.map((c) => (
            <Link key={c} to={`/produtos?categoria=${c}`} className="text-sm text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]">{categoryLabel(lang, c)}</Link>
          ))}
        </nav>

        <SearchAutocomplete className="ml-auto hidden w-56 lg:block" />

        <div className="ml-auto flex items-center gap-1 lg:ml-3">
          <LangSwitch className="mr-1 hidden sm:flex" />
          <Link to={customer ? '/conta' : '/entrar'} className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]" aria-label={t('nav.account')} title={customer ? t('nav.myAccount') : t('nav.login')}>
            <User className="h-5 w-5" />
            {customer && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent)]" />}
          </Link>
          <Link to="/favoritos" className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]" aria-label={t('nav.favorites')}>
            <Heart className="h-5 w-5" />
            {favCount > 0 && <Badge>{favCount}</Badge>}
          </Link>
          <Link to="/carrinho" className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]" aria-label={t('nav.cart')}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <Badge>{count}</Badge>}
          </Link>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--color-line)] bg-[var(--color-ink)] md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-5 py-3">
            <Link to="/produtos" className="py-2.5 text-sm text-[var(--color-muted)]">{t('nav.allSneakers')}</Link>
            {CATS.map((c) => <Link key={c} to={`/produtos?categoria=${c}`} className="py-2.5 text-sm text-[var(--color-muted)]">{categoryLabel(lang, c)}</Link>)}
            <Link to={customer ? '/conta' : '/entrar'} className="py-2.5 text-sm text-[var(--color-muted)]">{customer ? t('nav.myAccount') : t('nav.loginRegister')}</Link>
            <div className="pt-3"><LangSwitch /></div>
          </nav>
        </div>
      )}
    </header>
  )
}

function Badge({ children }) {
  return <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[10px] font-bold text-white">{children}</span>
}
