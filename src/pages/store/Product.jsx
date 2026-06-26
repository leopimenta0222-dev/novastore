import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Heart, Minus, Plus, ShoppingBag, ChevronLeft, Star } from 'lucide-react'
import { Container, Button, Card, Field, Input, Textarea, Loading, Badge, cx } from '../../components/ui'
import Stars from '../../components/Stars'
import RecommendedProducts from '../../components/RecommendedProducts'
import { useProduct, useReviews, useCreateReview } from '../../hooks/data'
import { useCart } from '../../context/CartProvider'
import { useFavorites } from '../../context/FavoritesProvider'
import { useToast } from '../../context/ToastProvider'
import { precoFinal, emPromocao, avgRating } from '../../lib/pricing'
import { formatBRL } from '../../lib/format'

export default function Product() {
  const { id } = useParams()
  const { data: product, isLoading } = useProduct(id)
  const { data: reviews } = useReviews(id)
  const { add } = useCart()
  const { has, toggle } = useFavorites()
  const toast = useToast()

  const [tamanho, setTamanho] = useState(null)
  const [cor, setCor] = useState(null)
  const [qtd, setQtd] = useState(1)
  const [img, setImg] = useState(0)

  if (isLoading) return <div className="pt-10"><Loading /></div>
  if (!product) return <Container className="py-20 text-center"><h1 className="font-[Archivo] text-3xl font-bold">Produto não encontrado</h1><Button as={Link} to="/produtos" className="mt-6">Ver catálogo</Button></Container>

  const promo = emPromocao(product)
  const semEstoque = product.estoque < 1
  const rating = avgRating(reviews)

  const handleAdd = () => {
    if (product.tamanhos?.length && !tamanho) return toast.show('Escolha o tamanho.', 'error')
    if (product.cores?.length && !cor) return toast.show('Escolha a cor.', 'error')
    add(product, { tamanho, cor, qtd })
    toast.show('Adicionado à sacola!')
  }

  return (
    <Container className="py-8">
      <Link to="/produtos" className="mb-6 inline-flex items-center gap-1 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]"><ChevronLeft className="h-4 w-4" /> Voltar</Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Galeria */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface-2)]">
            {promo && <Badge tone="promo" className="absolute left-4 top-4 z-10">Promoção</Badge>}
            {product.imagens?.[img] && <img src={product.imagens[img]} alt={product.nome} className="h-full w-full object-cover" />}
          </div>
          {product.imagens?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.imagens.map((src, i) => (
                <button key={i} onClick={() => setImg(i)} className={cx('h-16 w-16 overflow-hidden rounded-lg border', img === i ? 'border-[var(--color-accent)]' : 'border-[var(--color-line)]')}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="text-xs uppercase tracking-wide text-[var(--color-faint)]">{product.categoria}</div>
          <h1 className="mt-1 font-[Archivo] text-3xl font-bold uppercase sm:text-4xl">{product.nome}</h1>
          {reviews?.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <Stars value={rating} size={16} />
              <span className="text-sm text-[var(--color-muted)]">{rating} · {reviews.length} avaliações</span>
            </div>
          )}

          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-[Archivo] text-3xl font-bold text-[var(--color-accent)]">{formatBRL(precoFinal(product))}</span>
            {promo && <span className="text-lg text-[var(--color-faint)] line-through">{formatBRL(product.preco)}</span>}
          </div>

          <p className="mt-4 leading-relaxed text-[var(--color-muted)]">{product.descricao}</p>

          {product.tamanhos?.length > 0 && (
            <Variations title="Tamanho" options={product.tamanhos} value={tamanho} onChange={setTamanho} />
          )}
          {product.cores?.length > 0 && (
            <Variations title="Cor" options={product.cores} value={cor} onChange={setCor} />
          )}

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-[var(--color-line)] p-1">
              <button onClick={() => setQtd((q) => Math.max(1, q - 1))} className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--color-surface-2)]"><Minus className="h-4 w-4" /></button>
              <span className="tnum w-8 text-center">{qtd}</span>
              <button onClick={() => setQtd((q) => Math.min(product.estoque, q + 1))} className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--color-surface-2)]"><Plus className="h-4 w-4" /></button>
            </div>
            <Button onClick={handleAdd} disabled={semEstoque} className="flex-1" size="lg">
              <ShoppingBag className="h-4 w-4" /> {semEstoque ? 'Esgotado' : 'Adicionar à sacola'}
            </Button>
            <button onClick={() => toggle(product.id)} aria-label="Favoritar" className="flex h-13 w-13 items-center justify-center rounded-xl border border-[var(--color-line)] hover:bg-[var(--color-surface-2)]">
              <Heart className={cx('h-5 w-5', has(product.id) ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : 'text-[var(--color-text)]')} />
            </button>
          </div>
          {!semEstoque && <p className="mt-3 text-xs text-[var(--color-faint)]">{product.estoque} em estoque · enviado em até 2 dias úteis</p>}
        </div>
      </div>

      <ReviewsSection productId={id} reviews={reviews} rating={rating} />
      <RecommendedProducts product={product} />
    </Container>
  )
}

function Variations({ title, options, value, onChange }) {
  return (
    <div className="mt-5">
      <div className="mb-2 text-sm font-medium">{title}: <span className="text-[var(--color-muted)]">{value || 'selecione'}</span></div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o} onClick={() => onChange(o)}
            className={cx('min-w-11 rounded-lg border px-3 py-2 text-sm transition-colors',
              value === o ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white' : 'border-[var(--color-line)] hover:border-[var(--color-line-strong)]')}>
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

function ReviewsSection({ productId, reviews, rating }) {
  const createReview = useCreateReview(productId)
  const toast = useToast()
  const [nome, setNome] = useState('')
  const [nota, setNota] = useState(5)
  const [comentario, setComentario] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (nome.trim().length < 2) return toast.show('Informe seu nome.', 'error')
    try {
      await createReview.mutateAsync({ product_id: productId, nome: nome.trim(), nota, comentario: comentario.trim() || null })
      toast.show('Avaliação enviada. Valeu!')
      setNome(''); setComentario(''); setNota(5)
    } catch (err) {
      toast.show(err?.message || 'Erro ao enviar.', 'error')
    }
  }

  return (
    <section className="mt-14 border-t border-[var(--color-line)] pt-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <h2 className="font-[Archivo] text-2xl font-bold uppercase">Avaliações</h2>
          {reviews?.length > 0 ? (
            <>
              <div className="mt-2 flex items-center gap-2"><Stars value={rating} size={18} /><span className="text-[var(--color-muted)]">{rating} de 5 · {reviews.length} avaliações</span></div>
              <ul className="mt-6 space-y-5">
                {reviews.map((r) => (
                  <li key={r.id} className="border-b border-[var(--color-line)] pb-5 last:border-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{r.nome}</span>
                      <Stars value={r.nota} size={13} />
                    </div>
                    {r.comentario && <p className="mt-1.5 text-sm text-[var(--color-muted)]">{r.comentario}</p>}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-3 text-[var(--color-muted)]">Ainda sem avaliações. Seja o primeiro!</p>
          )}
        </div>

        <Card className="h-fit p-5">
          <h3 className="font-[Archivo] font-bold uppercase">Deixe sua avaliação</h3>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <Field label="Seu nome"><Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como te chamar?" /></Field>
            <div>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">Nota</span>
              <Stars value={nota} size={24} interactive onChange={setNota} />
            </div>
            <Field label="Comentário (opcional)"><Textarea value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="O que achou do produto?" /></Field>
            <Button type="submit" loading={createReview.isPending} className="w-full">Enviar avaliação</Button>
          </form>
        </Card>
      </div>
    </section>
  )
}
