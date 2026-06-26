import { describe, it, expect } from 'vitest'
import { shippingFor, FREE_SHIPPING } from './shipping'
import { revenueTotal, avgTicket, itemsSold, topProducts, revenueByDay } from './storeAnalytics'
import { sameCategory, alsoBought } from './recommend'

describe('shippingFor', () => {
  it('SP capital', () => { const s = shippingFor('01310-100', 100); expect(s.valor).toBe(19.9); expect(s.prazo).toBe(2) })
  it('RS', () => expect(shippingFor('90000-000', 100).valor).toBe(34.9))
  it('frete grátis acima do limite', () => expect(shippingFor('90000-000', FREE_SHIPPING).valor).toBe(0))
  it('cep inválido', () => expect(shippingFor('123', 100)).toBeNull())
})

const orders = [
  { status: 'pago', total: 100, criado_em: new Date(2026, 5, 1, 10).toISOString(), itens: [{ product_id: 'a', produto_nome: 'A', qtd: 1, preco_unit: 100 }] },
  { status: 'enviado', total: 60, criado_em: new Date(2026, 5, 3, 10).toISOString(), itens: [{ product_id: 'a', produto_nome: 'A', qtd: 1, preco_unit: 60 }] },
  { status: 'pendente', total: 999, criado_em: new Date(2026, 5, 3, 10).toISOString(), itens: [] },
]

describe('storeAnalytics', () => {
  it('revenueTotal só de pagos/enviados', () => expect(revenueTotal(orders)).toBe(160))
  it('avgTicket', () => expect(avgTicket(orders)).toBe(80))
  it('avgTicket vazio', () => expect(avgTicket([])).toBe(0))
  it('itemsSold', () => expect(itemsSold(orders)).toBe(2))
  it('topProducts', () => { const t = topProducts(orders, 5); expect(t[0].nome).toBe('A'); expect(t[0].receita).toBe(160) })
  it('revenueByDay preenche dias', () => {
    const out = revenueByDay(orders, new Date(2026, 5, 1), new Date(2026, 5, 3))
    expect(out).toHaveLength(3)
    expect(out[0]).toEqual({ date: '2026-06-01', total: 100 })
    expect(out[1].total).toBe(0)
  })
})

const products = [
  { id: 'a', categoria: 'Corrida', ativo: true },
  { id: 'b', categoria: 'Corrida', ativo: true },
  { id: 'c', categoria: 'Casual', ativo: true },
]

describe('recommend', () => {
  it('sameCategory exclui o próprio', () => {
    const out = sameCategory(products, products[0], 4)
    expect(out.map((p) => p.id)).toEqual(['b'])
  })
  it('alsoBought conta co-ocorrência', () => {
    const ords = [{ itens: [{ product_id: 'a' }, { product_id: 'c' }] }, { itens: [{ product_id: 'a' }, { product_id: 'c' }] }]
    const out = alsoBought(ords, 'a', products, 4)
    expect(out[0].id).toBe('c')
  })
})
