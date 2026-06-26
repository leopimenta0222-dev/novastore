import { supabase, isSupabaseConfigured } from '../supabase'
import { demo } from './demo'

const mapItems = (o) => ({ ...o, itens: o.order_items ?? o.itens ?? [] })

export async function createOrder(payload) {
  if (!isSupabaseConfigured) return demo.createOrder(payload)
  const { data, error } = await supabase.rpc('create_order', { p: payload })
  if (error) throw new Error(error.message || 'Não foi possível criar o pedido.')
  return data
}

export async function markPaid(orderId, session = null) {
  if (!isSupabaseConfigured) return demo.markPaid(orderId)
  const { data, error } = await supabase.rpc('mark_order_paid', { p_order_id: orderId, p_session: session })
  if (error) throw new Error(error.message || 'Não foi possível confirmar o pagamento.')
  return data
}

export async function getOrder(id) {
  if (!isSupabaseConfigured) return (await demo.listOrders()).find((o) => o.id === id) ?? null
  const { data, error } = await supabase.from('orders').select('*, order_items(*)').eq('id', id).single()
  if (error) throw error
  return mapItems(data)
}

export async function listOrders() {
  if (!isSupabaseConfigured) return demo.listOrders()
  const { data, error } = await supabase.from('orders').select('*, order_items(*)').order('criado_em', { ascending: false })
  if (error) throw error
  return (data ?? []).map(mapItems)
}

export async function updateOrderStatus(id, status) {
  if (!isSupabaseConfigured) return demo.updateOrderStatus(id, status)
  const { error } = await supabase.from('orders').update({ status }).eq('id', id)
  if (error) throw error
}

// Pedidos do cliente logado (demo: por e-mail; real: por user_id, protegido por RLS).
export async function listMyOrders(customer) {
  if (!customer) return []
  if (!isSupabaseConfigured) return demo.listMyOrders(customer.email)
  let q = supabase.from('orders').select('*, order_items(*)').order('criado_em', { ascending: false })
  if (customer.id) q = q.eq('user_id', customer.id)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []).map(mapItems)
}
