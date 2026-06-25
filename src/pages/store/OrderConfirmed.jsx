import { useEffect, useState, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Package, ArrowRight, AlertCircle } from 'lucide-react'
import { Container, Button, Card, Loading } from '../../components/ui'
import { useCart } from '../../context/CartProvider'
import { getOrder, markPaid } from '../../lib/db/orders'
import { formatBRL } from '../../lib/format'

export default function OrderConfirmed() {
  const [params] = useSearchParams()
  const { clear } = useCart()
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ok | error
  const ran = useRef(false)

  const orderId = params.get('order')
  const sessionId = params.get('session_id')

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    ;(async () => {
      try {
        if (sessionId) {
          // Fluxo Stripe: confirma o pagamento no servidor
          const res = await fetch(`/api/confirm-order?session_id=${encodeURIComponent(sessionId)}`)
          const json = await res.json()
          if (!res.ok) throw new Error(json.error || 'Falha ao confirmar.')
          setOrder(json.order)
        } else if (orderId) {
          const o = await getOrder(orderId)
          if (!o) throw new Error('Pedido não encontrado.')
          if (o.status === 'pendente') await markPaid(o.id)
          setOrder(o)
        } else {
          throw new Error('Pedido não informado.')
        }
        clear()
        setStatus('ok')
      } catch {
        setStatus('error')
      }
    })()
  }, [orderId, sessionId, clear])

  if (status === 'loading') return <div className="pt-20"><Loading label="Confirmando seu pedido…" /></div>

  if (status === 'error') {
    return (
      <Container className="py-20 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-[var(--color-faint)]" />
        <h1 className="mt-4 font-[Archivo] text-3xl font-bold uppercase">Algo deu errado</h1>
        <p className="mt-2 text-[var(--color-muted)]">Não conseguimos confirmar o pedido.</p>
        <Button as={Link} to="/" className="mt-8">Voltar à loja</Button>
      </Container>
    )
  }

  const itens = order?.itens ?? []

  return (
    <Container className="py-16">
      <div className="mx-auto max-w-lg text-center">
        <div className="reveal mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-accent)]/15">
          <CheckCircle2 className="h-10 w-10 text-[var(--color-accent)]" />
        </div>
        <h1 className="reveal mt-6 font-[Archivo] text-4xl font-black uppercase italic sm:text-5xl" style={{ animationDelay: '.08s' }}>Pedido confirmado!</h1>
        <p className="reveal mt-3 text-[var(--color-muted)]" style={{ animationDelay: '.16s' }}>
          Valeu pela compra! Pedido <span className="font-mono text-[var(--color-text)]">#{String(order?.id).slice(0, 8)}</span> — você recebe o rastreio por e-mail.
        </p>

        <Card className="reveal mt-8 p-5 text-left" style={{ animationDelay: '.24s' }}>
          <ul className="space-y-3">
            {itens.map((i, idx) => (
              <li key={idx} className="flex justify-between text-sm">
                <span className="text-[var(--color-muted)]">{i.qtd}× {i.produto_nome}{i.tamanho ? ` · ${i.tamanho}` : ''}</span>
                <span className="tnum">{formatBRL(i.preco_unit * i.qtd)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--color-line)] pt-4">
            <span className="font-semibold">Total</span>
            <span className="tnum font-[Archivo] text-xl font-bold text-[var(--color-accent)]">{formatBRL(order?.total)}</span>
          </div>
        </Card>

        <div className="reveal mt-6 flex flex-col items-center gap-3" style={{ animationDelay: '.32s' }}>
          <Button as={Link} to="/produtos" size="lg">Continuar comprando <ArrowRight className="h-4 w-4" /></Button>
          <Link to="/" className="text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]">Voltar à página inicial</Link>
        </div>
      </div>
    </Container>
  )
}
