import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useProducts } from '../hooks/data'
import { precoFinal } from '../lib/pricing'
import { formatBRL } from '../lib/format'
import { useLang } from '../context/LangProvider'
import { categoryLabel } from '../lib/translations'

export default function SearchAutocomplete({ className }) {
  const { lang, t } = useLang()
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 200)
    return () => clearTimeout(t)
  }, [q])

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const { data: products } = useProducts({ busca: debounced })
  const results = debounced.trim().length >= 2 ? (products ?? []).slice(0, 6) : []

  const go = (to) => { navigate(to); setOpen(false); setQ('') }
  const submit = (e) => { e.preventDefault(); if (q.trim()) go(`/produtos?busca=${encodeURIComponent(q)}`) }

  return (
    <div ref={ref} className={`relative ${className || ''}`}>
      <form onSubmit={submit}>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-faint)]" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder={t('search.placeholder')}
          className="h-10 w-full rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] pl-9 pr-4 text-sm placeholder:text-[var(--color-faint)] focus:border-[var(--color-accent)] focus:outline-none"
        />
      </form>

      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
          {results.map((p) => (
            <button key={p.id} onClick={() => go(`/produto/${p.id}`)} className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-[var(--color-surface-2)]">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-[var(--color-surface-2)]">
                {p.imagens?.[0] && <img src={p.imagens[0]} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{p.nome}</div>
                <div className="text-xs text-[var(--color-faint)]">{categoryLabel(lang, p.categoria)}</div>
              </div>
              <span className="tnum text-sm font-semibold text-[var(--color-accent)]">{formatBRL(precoFinal(p))}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
