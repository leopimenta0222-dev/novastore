import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

// Confirma o pagamento no Stripe e marca o pedido como pago (baixando o estoque).
export default async function handler(req, res) {
  const key = process.env.STRIPE_SECRET_KEY
  const supaUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const supaService = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key || !supaUrl || !supaService) {
    return res.status(500).json({ error: 'Servidor não configurado (Stripe/Supabase).' })
  }

  try {
    const sessionId = req.query.session_id
    if (!sessionId) return res.status(400).json({ error: 'session_id ausente.' })

    const stripe = new Stripe(key)
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ error: 'Pagamento ainda não confirmado.' })
    }

    const orderId = session.metadata?.order_id
    const supabase = createClient(supaUrl, supaService)
    const { error } = await supabase.rpc('mark_order_paid', { p_order_id: orderId, p_session: sessionId })
    if (error) throw error

    const { data: order } = await supabase.from('orders').select('*, order_items(*)').eq('id', orderId).single()
    res.status(200).json({ order: { ...order, itens: order?.order_items ?? [] } })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Falha ao confirmar o pedido.' })
  }
}
