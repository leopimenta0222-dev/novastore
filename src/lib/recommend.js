export function sameCategory(products, product, n = 4) {
  if (!product) return []
  return (products || []).filter((p) => p.id !== product.id && p.categoria === product.categoria && p.ativo !== false).slice(0, n)
}

// "Quem comprou também levou": produtos que aparecem nos mesmos pedidos do produto alvo.
export function alsoBought(orders, productId, products, n = 4) {
  const counts = {}
  for (const o of orders || []) {
    const ids = (o.itens || []).map((i) => i.product_id)
    if (ids.includes(productId)) {
      for (const id of ids) if (id !== productId) counts[id] = (counts[id] || 0) + 1
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => (products || []).find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, n)
}
