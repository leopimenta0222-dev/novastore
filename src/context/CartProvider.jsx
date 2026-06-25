import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { cartKey, cartSubtotal, precoFinal } from '../lib/pricing'

const CartContext = createContext(null)
const read = () => { try { return JSON.parse(localStorage.getItem('ns.cart')) ?? [] } catch { return [] } }

export function CartProvider({ children }) {
  const [items, setItems] = useState(read)

  useEffect(() => {
    try { localStorage.setItem('ns.cart', JSON.stringify(items)) } catch { /* ignore */ }
  }, [items])

  const add = useCallback((product, { tamanho = null, cor = null, qtd = 1 } = {}) => {
    const item = {
      product_id: product.id, nome: product.nome, imagem: product.imagens?.[0] ?? null,
      precoUnit: precoFinal(product), tamanho, cor, qtd,
    }
    const key = cartKey(item)
    setItems((prev) => {
      const found = prev.find((i) => cartKey(i) === key)
      if (found) return prev.map((i) => (cartKey(i) === key ? { ...i, qtd: i.qtd + qtd } : i))
      return [...prev, item]
    })
  }, [])

  const setQty = useCallback((key, qtd) => {
    setItems((prev) => (qtd <= 0 ? prev.filter((i) => cartKey(i) !== key) : prev.map((i) => (cartKey(i) === key ? { ...i, qtd } : i))))
  }, [])

  const remove = useCallback((key) => setItems((prev) => prev.filter((i) => cartKey(i) !== key)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = {
    items,
    add,
    setQty,
    remove,
    clear,
    count: items.reduce((s, i) => s + i.qtd, 0),
    subtotal: cartSubtotal(items),
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
