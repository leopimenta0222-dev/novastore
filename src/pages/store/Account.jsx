import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Package, LogOut, ShoppingBag } from 'lucide-react'
import { Container, Button, Card, Badge, Loading, EmptyState } from '../../components/ui'
import { useCustomer } from '../../context/CustomerAuthProvider'
import { listMyOrders } from '../../lib/db/orders'
import { formatBRL, formatDateTime } from '../../lib/format'

export default function Account() {
  const { customer, loading: authLoading, signOut } = useCustomer()
  const navigate = useNavigate()

  useEffect(() => {
    if (!authLoading && !customer) navigate('/entrar', { replace: true, state: { from: '/conta' } })
  }, [authLoading, customer, navigate])

  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-orders', customer?.email, customer?.id],
    queryFn: () => listMyOrders(customer),
    enabled: Boolean(customer),
  })

  if (authLoading || !customer) return <div className="pt-20"><Loading /></div>

  return (
    <Container className="py-10">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-[Archivo] text-4xl font-bold uppercase">Minha conta</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">Olá, {customer.nome || customer.email} 👋</p>
        </div>
        <Button variant="subtle" onClick={async () => { await signOut(); navigate('/') }}><LogOut className="h-4 w-4" /> Sair</Button>
      </div>

      <h2 className="mb-4 font-[Archivo] text-xl font-bold uppercase">Meus pedidos</h2>
      {isLoading ? (
        <Loading />
      ) : !orders?.length ? (
        <EmptyState icon={ShoppingBag} title="Você ainda não comprou" text="Quando fizer um pedido, ele aparece aqui."
          action={<Button as={Link} to="/produtos" className="mt-2">Ver tênis</Button>} />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Card key={o.id} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Pedido #{String(o.id).slice(0, 8)}</div>
                  <div className="text-xs text-[var(--color-muted)]">{formatDateTime(o.criado_em)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={o.status}>{o.status}</Badge>
                  <span className="tnum font-[Archivo] font-bold">{formatBRL(o.total)}</span>
                </div>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2 border-t border-[var(--color-line)] pt-3 text-xs text-[var(--color-muted)]">
                {(o.itens ?? []).map((i, idx) => (
                  <li key={idx} className="rounded-full bg-[var(--color-surface-2)] px-2.5 py-1">{i.qtd}× {i.produto_nome}{i.tamanho ? ` · ${i.tamanho}` : ''}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </Container>
  )
}
