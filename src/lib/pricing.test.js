import { describe, it, expect } from 'vitest'
import { precoFinal, emPromocao, cartSubtotal, couponDiscount, cartKey, avgRating } from './pricing'

describe('precoFinal', () => {
  it('usa a promoção quando válida', () => expect(precoFinal({ preco: 100, preco_promo: 80 })).toBe(80))
  it('ignora promo >= preço', () => expect(precoFinal({ preco: 100, preco_promo: 120 })).toBe(100))
  it('sem promo usa preço cheio', () => expect(precoFinal({ preco: 100 })).toBe(100))
})

describe('emPromocao', () => {
  it('true quando há promo', () => expect(emPromocao({ preco: 100, preco_promo: 80 })).toBe(true))
  it('false sem promo', () => expect(emPromocao({ preco: 100 })).toBe(false))
})

describe('cartSubtotal', () => {
  it('soma preço x qtd', () =>
    expect(cartSubtotal([{ precoUnit: 50, qtd: 2 }, { precoUnit: 30, qtd: 1 }])).toBe(130))
})

describe('couponDiscount', () => {
  it('aplica percentual', () => expect(couponDiscount(200, 10)).toBe(20))
  it('zero sem cupom', () => expect(couponDiscount(200, 0)).toBe(0))
})

describe('cartKey', () => {
  it('inclui tamanho e cor', () => expect(cartKey({ product_id: 'p1', tamanho: '40', cor: 'Preto' })).toBe('p1|40|Preto'))
})

describe('avgRating', () => {
  it('média arredondada', () => expect(avgRating([{ nota: 4 }, { nota: 5 }])).toBe(4.5))
  it('zero sem reviews', () => expect(avgRating([])).toBe(0))
})
