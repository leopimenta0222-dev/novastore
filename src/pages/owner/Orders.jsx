import { useState, useMemo } from 'react'
import { ChevronDown, ClipboardList, Package } from 'lucide-react'
import { Card, Badge, Select, Loading, EmptyState, cx } from '../../components/ui'
import { useOrders, useUpdateOrderStatus } from '../../hooks/data'
import { formatBRL, formatDateTime } from '../../lib/format'

const STATUSES = ['pendente', 'pago', 'enviado', 'cancelado']
const FILTERS = [{ v: 'todos', l: 'Todos' }, ...STATUSES.map((s) => ({ v: s, l: s[0].toUpperCase() + s.slice(1) }))]

export default function Orders() {
  const { data: orders, isLoading } = useOrders()
  const updateStatus = useUpdateOrderStatus()
  const [filter, setFilter] = useState('todos')
  const [expanded, setExpanded] = useState(null)

  const rows = useMemo(() => {
    let list = orders ?? []
    if (filter !== 'todos') list = list.filter((o) => o.status === filter)
    return list
  }, [orders, filter])

  if (isLoading) return <Loading />

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[Archivo] text-3xl font-bold uppercase sm:text-4xl">Pedidos</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">Acompanhe e atualize o status das vendas.</p>
        </div>
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 sm:w-48">
          {FILTERS.map((f) => <option key={f.v} value={f.v}>{f.l}</option>)}
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Nenhum pedido" text="Os pedidos da loja aparecem aqui." />
      ) : (
        <Card className="divide-y divide-[var(--color-line)]">
          {rows.map((o) => (
            <div key={o.id}>
              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <button onClick={() => setExpanded(expanded === o.id ? null : o.id)} className="flex flex-1 items-center gap-3 text-left">
                  <ChevronDown className={cx('h-4 w-4 shrink-0 text-[var(--color-faint)] transition-transform', expanded === o.id && 'rotate-180')} />
                  <div className="min-w-0">
                    <div className="font-medium">{o.cliente_nome}</div>
                    <div className="text-xs text-[var(--color-muted)]">{formatDateTime(o.criado_em)} · #{String(o.id).slice(0, 8)}</div>
                  </div>
                </button>
                <div className="flex items-center gap-3 pl-7 sm:pl-0">
                  <span className="tnum font-[Archivo] font-bold">{formatBRL(o.total)}</span>
                  <Badge tone={o.status}>{o.status}</Badge>
                  <Select value={o.status} onChange={(e) => updateStatus.mutate({ id: o.id, status: e.target.value })} className="h-9 w-32 text-sm">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </div>
              </div>
              {expanded === o.id && (
                <div className="bg-[var(--color-surface-2)] px-4 py-3 sm:px-11">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 text-xs uppercase tracking-wide text-[var(--color-faint)]">Itens</div>
                      <ul className="space-y-1 text-sm">
                        {(o.itens ?? []).map((i, idx) => (
                          <li key={idx} className="flex justify-between text-[var(--color-muted)]">
                            <span>{i.qtd}× {i.produto_nome}{i.tamanho ? ` (${i.tamanho})` : ''}</span>
                            <span className="tnum">{formatBRL(i.preco_unit * i.qtd)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-sm">
                      <div className="mb-1 text-xs uppercase tracking-wide text-[var(--color-faint)]">Entrega</div>
                      <p className="text-[var(--color-muted)]">{o.email}{o.telefone ? ` · ${o.telefone}` : ''}</p>
                      {o.endereco && <p className="text-[var(--color-muted)]">{o.endereco.rua}, {o.endereco.cidade}/{o.endereco.uf} · {o.endereco.cep}</p>}
                      {o.cupom && <p className="mt-1 text-[var(--color-accent)]">Cupom: {o.cupom}</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  )
}
