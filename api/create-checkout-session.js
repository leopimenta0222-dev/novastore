import Stripe from 'stripe'

// Cria uma sessão do Stripe Checkout (modo teste) e devolve a URL de pagamento.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' })
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return res.status(500).json({ error: 'Stripe não configurado no servidor.' })

  try {
    const stripe = new Stripe(key)
    const { order_id, itens, origin } = req.body || {}
    if (!order_id || !Array.isArray(itens) || itens.length === 0) {
      return res.status(400).json({ error: 'Dados do pedido inválidos.' })
    }

    const line_items = itens.map((i) => ({
      price_data: {
        currency: 'brl',
        product_data: { name: i.nome },
        unit_amount: Math.round(Number(i.preco) * 100),
      },
      quantity: i.qtd,
    }))

    const base = origin || `https://${req.headers.host}`
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      metadata: { order_id },
      success_url: `${base}/pedido-confirmado?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/carrinho`,
    })

    res.status(200).json({ url: session.url })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Falha ao iniciar o pagamento.' })
  }
}
