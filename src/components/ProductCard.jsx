import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { cx, Badge } from './ui'
import Stars from './Stars'
import { useFavorites } from '../context/FavoritesProvider'
import { useLang } from '../context/LangProvider'
import { categoryLabel } from '../lib/translations'
import { precoFinal, emPromocao, avgRating } from '../lib/pricing'
import { formatBRL } from '../lib/format'

export default function ProductCard({ product }) {
  const { has, toggle } = useFavorites()
  const { lang, t } = useLang()
  const fav = has(product.id)
  const promo = emPromocao(product)
  const rating = avgRating(product.reviews)
  const nReviews = product.reviews?.length ?? 0

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] transition-all hover:border-[var(--color-line-strong)]">
      <button
        onClick={(e) => { e.preventDefault(); toggle(product.id) }}
        aria-label={t('product.favorite')}
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-ink)]/70 backdrop-blur transition-colors hover:bg-[var(--color-ink)]"
      >
        <Heart className={cx('h-4.5 w-4.5', fav ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : 'text-[var(--color-text)]')} />
      </button>

      <Link to={`/produto/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-[var(--color-surface-2)]">
          {promo && <Badge tone="promo" className="absolute left-3 top-3 z-10">{t('card.promo')}</Badge>}
          {product.imagens?.[0] ? (
            <img src={product.imagens[0]} alt={product.nome} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full items-center justify-center text-[var(--color-faint)]">{t('card.noPhoto')}</div>
          )}
        </div>

        <div className="p-4">
          <div className="text-xs uppercase tracking-wide text-[var(--color-faint)]">{categoryLabel(lang, product.categoria)}</div>
          <h3 className="mt-0.5 line-clamp-1 font-semibold">{product.nome}</h3>
          {nReviews > 0 && (
            <div className="mt-1 flex items-center gap-1.5">
              <Stars value={rating} size={12} />
              <span className="text-xs text-[var(--color-faint)]">({nReviews})</span>
            </div>
          )}
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tnum font-[Archivo] text-lg font-bold">{formatBRL(precoFinal(product))}</span>
            {promo && <span className="tnum text-sm text-[var(--color-faint)] line-through">{formatBRL(product.preco)}</span>}
          </div>
        </div>
      </Link>
    </div>
  )
}
