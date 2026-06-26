// Frete simulado por faixa de CEP (primeiro dígito = região dos Correios).
export const FREE_SHIPPING = 399

const TABLE = {
  '0': ['São Paulo (capital)', 19.9, 2],
  '1': ['São Paulo (interior)', 24.9, 3],
  '2': ['Rio de Janeiro / Espírito Santo', 29.9, 4],
  '3': ['Minas Gerais', 29.9, 4],
  '4': ['Bahia / Sergipe', 34.9, 6],
  '5': ['Nordeste', 39.9, 7],
  '6': ['Norte', 44.9, 9],
  '7': ['Centro-Oeste', 34.9, 5],
  '8': ['Paraná / Santa Catarina', 29.9, 4],
  '9': ['Rio Grande do Sul', 34.9, 5],
}

export function shippingFor(cep, subtotal = 0) {
  const d = String(cep || '').replace(/\D/g, '')
  if (d.length < 8) return null
  const [regiao, valor, prazo] = TABLE[d[0]] || ['Brasil', 39.9, 8]
  if (Number(subtotal) >= FREE_SHIPPING) return { regiao, valor: 0, prazo, gratis: true }
  return { regiao, valor, prazo, gratis: false }
}
