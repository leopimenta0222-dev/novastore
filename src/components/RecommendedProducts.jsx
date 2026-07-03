import { useMemo } from 'react'
import ProductCard from './ProductCard'
import { useProducts, useOrders } from '../hooks/data'
import { alsoBought, sameCategory } from '../lib/recommend'
import { useLang } from '../context/LangProvider'

export default function RecommendedProducts({ product }) {
  const { t } = useLang()
  const { data: products } = useProducts({})
  const { data: orders } = useOrders()

  const recs = useMemo(() => {
    if (!product || !products) return []
    const also = alsoBought(orders, product.id, products, 4)
    const seen = new Set([product.id, ...also.map((p) => p.id)])
    const fill = sameCategory(products, product, 8).filter((p) => !seen.has(p.id))
    return [...also, ...fill].slice(0, 4)
  }, [product, products, orders])

  if (recs.length === 0) return null

  return (
    <section className="mt-14 border-t border-[var(--color-line)] pt-10">
      <h2 className="mb-6 font-[Archivo] text-2xl font-bold uppercase">{t('recommend.title')}</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {recs.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  )
}
