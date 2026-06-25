import { Link } from 'react-router-dom'
import { ArrowRight, Truck, ShieldCheck, Tag } from 'lucide-react'
import { Container, Button, Skeleton } from '../../components/ui'
import ProductCard from '../../components/ProductCard'
import { useProducts } from '../../hooks/data'

const HERO = 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1600&q=80&auto=format&fit=crop'
const CATS = [
  { nome: 'Corrida', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=70&auto=format&fit=crop' },
  { nome: 'Casual', img: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=70&auto=format&fit=crop' },
  { nome: 'Basquete', img: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&q=70&auto=format&fit=crop' },
  { nome: 'Skate', img: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=600&q=70&auto=format&fit=crop' },
]

export default function Home() {
  const { data: destaques, isLoading } = useProducts({ destaque: true })

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-ink)] via-[var(--color-ink)]/85 to-[var(--color-ink)]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] to-transparent" />
        </div>
        <Container className="relative z-10 flex min-h-[78vh] flex-col justify-center py-20">
          <p className="reveal font-[Archivo] text-sm font-bold uppercase tracking-[0.3em] text-[var(--color-accent)]">Coleção 2026</p>
          <h1 className="reveal mt-4 max-w-2xl font-[Archivo] text-[clamp(2.8rem,9vw,6rem)] font-black uppercase italic leading-[0.9]" style={{ animationDelay: '.08s' }}>
            Pisa forte,<br />pisa <span className="text-[var(--color-accent)]">Pisada.</span>
          </h1>
          <p className="reveal mt-5 max-w-md text-lg text-[var(--color-muted)]" style={{ animationDelay: '.16s' }}>
            Os drops mais quentes de tênis e streetwear. Conforto, estilo e entrega pra todo o Brasil.
          </p>
          <div className="reveal mt-8 flex flex-wrap gap-3" style={{ animationDelay: '.24s' }}>
            <Button as={Link} to="/produtos" size="lg" className="group">Ver coleção <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Button>
            <Button as={Link} to="/produtos?categoria=Corrida" size="lg" variant="outline">Linha corrida</Button>
          </div>
        </Container>
      </section>

      {/* Trust bar */}
      <section className="border-y border-[var(--color-line)] bg-[var(--color-surface)]">
        <Container className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-3">
          <Trust icon={Truck} title="Frete pra todo Brasil" text="Acompanhe o rastreio em tempo real." />
          <Trust icon={ShieldCheck} title="Pagamento seguro" text="Cartão, Pix e boleto com proteção." />
          <Trust icon={Tag} title="Cupom PISADA10" text="10% off na primeira compra." />
        </Container>
      </section>

      {/* Categorias */}
      <section className="py-16">
        <Container>
          <h2 className="mb-6 font-[Archivo] text-3xl font-bold uppercase">Categorias</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATS.map((c) => (
              <Link key={c.nome} to={`/produtos?categoria=${c.nome}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--color-line)]">
                <img src={c.img} alt={c.nome} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)] via-transparent" />
                <div className="absolute bottom-0 left-0 p-4">
                  <span className="font-[Archivo] text-xl font-bold uppercase">{c.nome}</span>
                  <div className="flex items-center gap-1 text-sm text-[var(--color-accent)]">Ver <ArrowRight className="h-3.5 w-3.5" /></div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Destaques */}
      <section className="pb-20">
        <Container>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="font-[Archivo] text-3xl font-bold uppercase">Destaques</h2>
            <Link to="/produtos" className="flex items-center gap-1 text-sm text-[var(--color-accent)] hover:underline">Ver todos <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4]" />)
              : destaques?.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Container>
      </section>
    </>
  )
}

function Trust({ icon: Icon, title, text }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)]/15 text-[var(--color-accent)]"><Icon className="h-5 w-5" /></span>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-[var(--color-muted)]">{text}</div>
      </div>
    </div>
  )
}
