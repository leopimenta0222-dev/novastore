import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { Container, Loading, EmptyState, Button } from '../../components/ui'
import ProductCard from '../../components/ProductCard'
import { useFavorites } from '../../context/FavoritesProvider'
import { useProducts } from '../../hooks/data'
import { useLang } from '../../context/LangProvider'

export default function Favorites() {
  const { ids } = useFavorites()
  const { t } = useLang()
  const { data: products, isLoading } = useProducts({})
  const favs = (products ?? []).filter((p) => ids.includes(p.id))

  if (isLoading) return <div className="pt-10"><Loading /></div>

  return (
    <Container className="py-10">
      <h1 className="mb-6 font-[Archivo] text-4xl font-bold uppercase">{t('favorites.title')}</h1>
      {favs.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t('favorites.emptyTitle')}
          text={t('favorites.emptyText')}
          action={<Button as={Link} to="/produtos" className="mt-2">{t('favorites.explore')}</Button>}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {favs.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </Container>
  )
}
