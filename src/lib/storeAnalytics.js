import { format, eachDayOfInterval, parseISO } from 'date-fns'

const round = (n) => Math.round(n * 100) / 100
const asDate = (d) => (d instanceof Date ? d : typeof d === 'string' ? parseISO(d) : new Date(d))

export const paidOrders = (orders) => (orders || []).filter((o) => o.status === 'pago' || o.status === 'enviado')

export const revenueTotal = (orders) => round(paidOrders(orders).reduce((s, o) => s + Number(o.total || 0), 0))
export const ordersCount = (orders) => paidOrders(orders).length
export const avgTicket = (orders) => {
  const p = paidOrders(orders)
  return p.length ? round(revenueTotal(orders) / p.length) : 0
}
export const itemsSold = (orders) =>
  paidOrders(orders).reduce((s, o) => s + (o.itens || []).reduce((a, i) => a + i.qtd, 0), 0)

export function revenueByDay(orders, from, to) {
  const days = eachDayOfInterval({ start: asDate(from), end: asDate(to) })
  const map = {}
  for (const o of paidOrders(orders)) {
    const key = format(asDate(o.criado_em), 'yyyy-MM-dd')
    map[key] = (map[key] || 0) + Number(o.total || 0)
  }
  return days.map((d) => {
    const key = format(d, 'yyyy-MM-dd')
    return { date: key, total: round(map[key] || 0) }
  })
}

export function topProducts(orders, n = 5) {
  const map = {}
  for (const o of paidOrders(orders))
    for (const it of o.itens || []) {
      const key = it.produto_nome || it.product_id
      if (!map[key]) map[key] = { nome: key, qtd: 0, receita: 0 }
      map[key].qtd += it.qtd
      map[key].receita += Number(it.preco_unit) * it.qtd
    }
  return Object.values(map)
    .map((p) => ({ ...p, receita: round(p.receita) }))
    .sort((a, b) => b.receita - a.receita)
    .slice(0, n)
}

export function statusCounts(orders) {
  const c = { pendente: 0, pago: 0, enviado: 0, cancelado: 0 }
  for (const o of orders || []) c[o.status] = (c[o.status] || 0) + 1
  return c
}
