const round = (n) => Math.round(n * 100) / 100

// Preço efetivo: usa a promoção quando válida (> 0 e menor que o preço cheio).
export function precoFinal(p) {
  const promo = Number(p?.preco_promo)
  const preco = Number(p?.preco) || 0
  return promo > 0 && promo < preco ? promo : preco
}

export const emPromocao = (p) => precoFinal(p) < (Number(p?.preco) || 0)

export const cartSubtotal = (items) =>
  round((items || []).reduce((s, i) => s + Number(i.precoUnit) * i.qtd, 0))

export const couponDiscount = (subtotal, pct) => round((Number(subtotal) || 0) * (Number(pct) || 0) / 100)

// Chave única do item no carrinho (mesmo produto, tamanho/cor diferentes = linhas distintas).
export const cartKey = (item) => `${item.product_id}|${item.tamanho || ''}|${item.cor || ''}`

export function avgRating(reviews) {
  if (!reviews?.length) return 0
  const sum = reviews.reduce((s, r) => s + Number(r.nota || 0), 0)
  return Math.round((sum / reviews.length) * 10) / 10
}
