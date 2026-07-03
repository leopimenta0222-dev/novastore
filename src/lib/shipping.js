// Frete simulado por faixa de CEP (primeiro dígito = região dos Correios).
// `regiao` is a stable region KEY; the UI localizes it via shipRegionLabel().
export const FREE_SHIPPING = 399

const TABLE = {
  '0': ['saoPauloCapital', 19.9, 2],
  '1': ['saoPauloInterior', 24.9, 3],
  '2': ['rjEs', 29.9, 4],
  '3': ['minasGerais', 29.9, 4],
  '4': ['bahiaSergipe', 34.9, 6],
  '5': ['nordeste', 39.9, 7],
  '6': ['norte', 44.9, 9],
  '7': ['centroOeste', 34.9, 5],
  '8': ['prSc', 29.9, 4],
  '9': ['rioGrandeSul', 34.9, 5],
}

export function shippingFor(cep, subtotal = 0) {
  const d = String(cep || '').replace(/\D/g, '')
  if (d.length < 8) return null
  const [regiao, valor, prazo] = TABLE[d[0]] || ['brasil', 39.9, 8]
  if (Number(subtotal) >= FREE_SHIPPING) return { regiao, valor: 0, prazo, gratis: true }
  return { regiao, valor, prazo, gratis: false }
}
