import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { cartKey, cartSubtotal, precoFinal, couponDiscount } from '../lib/pricing'
import { shippingFor } from '../lib/shipping'

const CartContext = createContext(null)
const read = () => { try { return JSON.parse(localStorage.getItem('ns.cart')) ?? [] } catch { return [] } }
const readCoupon = () => { try { return JSON.parse(localStorage.getItem('ns.coupon')) ?? null } catch { return null } }
const readCep = () => { try { return localStorage.getItem('ns.cep') ?? '' } catch { return '' } }

export function CartProvider({ children }) {
  const [items, setItems] = useState(read)
  const [coupon, setCoupon] = useState(readCoupon)
  const [cep, setCep] = useState(readCep)

  useEffect(() => {
    try { localStorage.setItem('ns.cart', JSON.stringify(items)) } catch { /* ignore */ }
  }, [items])

  useEffect(() => {
    try { localStorage.setItem('ns.coupon', JSON.stringify(coupon)) } catch { /* ignore */ }
  }, [coupon])

  useEffect(() => {
    try { localStorage.setItem('ns.cep', cep) } catch { /* ignore */ }
  }, [cep])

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
  const clear = useCallback(() => { setItems([]); setCoupon(null) }, [])

  const subtotal = cartSubtotal(items)
  const desconto = coupon ? couponDiscount(subtotal, coupon.desconto_pct) : 0
  const shipping = cep ? shippingFor(cep, subtotal) : null
  const frete = shipping?.valor ?? 0

  const value = {
    items,
    add,
    setQty,
    remove,
    clear,
    coupon,
    setCoupon,
    cep,
    setFreteCep: setCep,
    shipping,
    frete,
    count: items.reduce((s, i) => s + i.qtd, 0),
    subtotal,
    desconto,
    total: Math.round((subtotal - desconto + frete) * 100) / 100,
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
