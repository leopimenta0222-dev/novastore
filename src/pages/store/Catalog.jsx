import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, PackageSearch } from 'lucide-react'
import { Container, Select, Skeleton, EmptyState, cx } from '../../components/ui'
import ProductCard from '../../components/ProductCard'
import { useProducts } from '../../hooks/data'
import { precoFinal } from '../../lib/pricing'
import { useLang } from '../../context/LangProvider'
import { categoryLabel } from '../../lib/translations'

const CATS = ['todos', 'Corrida', 'Casual', 'Basquete', 'Skate']

export default function Catalog() {
  const { lang, t } = useLang()
  const [params, setParams] = useSearchParams()
  const categoria = params.get('categoria') || 'todos'
  const busca = params.get('busca') || ''
  const ordem = params.get('ordem') || 'relevancia'

  const { data: products, isLoading } = useProducts({ categoria, busca })

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'todos') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const sorted = useMemo(() => {
    const list = [...(products ?? [])]
    if (ordem === 'menor') list.sort((a, b) => precoFinal(a) - precoFinal(b))
    if (ordem === 'maior') list.sort((a, b) => precoFinal(b) - precoFinal(a))
    return list
  }, [products, ordem])

  return (
    <Container className="py-10">
      <div className="mb-6">
        <h1 className="font-[Archivo] text-4xl font-bold uppercase">{categoria === 'todos' ? t('catalog.allSneakers') : categoryLabel(lang, categoria)}</h1>
        {busca && <p className="mt-1 text-sm text-[var(--color-muted)]">{t('catalog.resultsFor', { q: busca })}</p>}
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button key={c} onClick={() => setParam('categoria', c)}
              className={cx('rounded-full border px-4 py-1.5 text-sm transition-colors',
                categoria === c ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white' : 'border-[var(--color-line)] text-[var(--color-muted)] hover:bg-[var(--color-surface-2)]')}>
              {c === 'todos' ? t('cat.all') : categoryLabel(lang, c)}
            </button>
          ))}
        </div>
        <div className="flex gap-2 sm:ml-auto">
          {busca && (
            <button onClick={() => setParam('busca', '')} className="flex items-center gap-1 rounded-full border border-[var(--color-line)] px-3 py-1.5 text-sm text-[var(--color-muted)]">
              <Search className="h-3.5 w-3.5" /> {t('catalog.clearSearch')}
            </button>
          )}
          <Select value={ordem} onChange={(e) => setParam('ordem', e.target.value)} className="h-9 w-44 text-sm">
            <option value="relevancia">{t('sort.relevance')}</option>
            <option value="menor">{t('sort.priceLow')}</option>
            <option value="maior">{t('sort.priceHigh')}</option>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4]" />)}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState icon={PackageSearch} title={t('catalog.emptyTitle')} text={t('catalog.emptyText')} />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {sorted.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </Container>
  )
}
