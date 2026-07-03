// Backend "demo" — usado sem Supabase. Espelha o seed em localStorage.
const LS_PRODUCTS = 'ns.demo.products'
const LS_ORDERS = 'ns.demo.orders'
const LS_REVIEWS = 'ns.demo.reviews'
const LS_SESSION = 'ns.demo.session'
const LS_CUSTOMER = 'ns.demo.customer'
const LS_CUSTOMERS = 'ns.demo.customers'

const uid = () => globalThis.crypto?.randomUUID?.() ?? 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
// Error carrying a stable `code` so the UI can localize it (message is a pt fallback).
const codedError = (code, message) => Object.assign(new Error(message), { code })
const read = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb } catch { return fb } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }

const img = (id) => `https://images.unsplash.com/photo-${id}?w=800&q=80&auto=format&fit=crop`
const rint = (min, max) => min + Math.floor(Math.random() * (max - min + 1))

// Each product carries a Portuguese description and an English one (descricao_en).
// Category values stay canonical (Portuguese) and are localized at display time.
const BASE_PRODUCTS = [
  ['Velocità Pro', 'Tênis de corrida com amortecimento responsivo e cabedal em mesh respirável.', 'Running shoe with responsive cushioning and a breathable mesh upper.', 599, 499, 'Corrida', 24, ['1542291026-7eec264c27ff', '1460353581641-37baddab0fa2'], ['38','39','40','41','42','43'], ['Vermelho','Preto'], true],
  ['Aero Run', 'Leve e ventilado, feito pra quilometragem diária sem peso nos pés.', 'Light and airy, built for daily mileage with no weight on your feet.', 459, null, 'Corrida', 30, ['1606107557195-0e29a4b5b4aa'], ['38','39','40','41','42','43','44'], ['Branco','Laranja'], false],
  ['Street King High', 'Cano alto com travamento no tornozelo. Presença na quadra e na rua.', 'High-top with ankle lockdown. Presence on the court and in the street.', 829, null, 'Basquete', 16, ['1600185365926-3a2ce3cdb9eb'], ['39','40','41','42','43','44'], ['Preto'], true],
  ['Court Classic', 'O clássico de quadra reinventado em couro premium.', 'The court classic reimagined in premium leather.', 699, null, 'Basquete', 20, ['1525966222134-fcfa99b8ae77'], ['39','40','41','42','43'], ['Branco','Vermelho'], false],
  ['Daily Canvas', 'Lona casual pro dia a dia. Combina com tudo, custa pouco.', 'Casual canvas for everyday wear. Goes with everything, easy on the wallet.', 299, 249, 'Casual', 40, ['1539185441755-769473a23570'], ['37','38','39','40','41','42'], ['Branco','Preto','Bege'], false],
  ['Urban Suede', 'Camurça macia e solado robusto. Streetwear com pegada premium.', 'Soft suede and a rugged sole. Streetwear with a premium edge.', 559, null, 'Casual', 22, ['1595950653106-6c9ebd614d3a'], ['38','39','40','41','42','43'], ['Marrom','Cinza'], false],
  ['Skate Deck Pro', 'Sola vulcanizada e reforço nas áreas de atrito. Feito pro grind.', 'Vulcanized sole with reinforced wear zones. Made for the grind.', 459, null, 'Skate', 26, ['1525966222134-fcfa99b8ae77'], ['38','39','40','41','42','43'], ['Preto','Branco'], false],
  ['Grind Low', 'Perfil baixo, máxima sensibilidade no shape. Resistente a quedas.', 'Low profile for maximum board feel. Built to take a beating.', 419, null, 'Skate', 18, ['1556906781-9a412961c28c'], ['38','39','40','41','42'], ['Laranja','Preto'], false],
  ['Cloud Walker', 'Espuma de alto retorno que parece andar nas nuvens.', 'High-rebound foam that feels like walking on clouds.', 749, null, 'Corrida', 21, ['1514989940723-e8e51635b782'], ['39','40','41','42','43','44'], ['Azul','Branco'], true],
  ['Retro 84', 'Inspiração oitentista, paleta vintage. Ícone que voltou.', 'Eighties-inspired with a vintage palette. An icon that came back.', 649, 549, 'Casual', 19, ['1549298916-b41d501d3772'], ['38','39','40','41','42','43'], ['Branco','Vermelho','Azul'], false],
  ['Slam Dunk Mid', 'Médio cano com amortecimento de impacto pra saltos.', 'Mid-top with impact cushioning for jumps.', 779, null, 'Basquete', 14, ['1608231387042-66d1773070a5'], ['40','41','42','43','44'], ['Branco','Verde'], false],
  ['Concrete Skate', 'Durabilidade pra encarar o concreto todo dia.', 'Durability to face the concrete every single day.', 389, null, 'Skate', 28, ['1600185365926-3a2ce3cdb9eb'], ['38','39','40','41','42','43'], ['Cinza','Preto'], false],
  ['Marathon Elite', 'Placa de carbono e leveza extrema. Pra quebrar recordes.', 'Carbon plate and extreme lightness. Made to break records.', 899, null, 'Corrida', 12, ['1551107696-a4b0c5a0d9a2'], ['39','40','41','42','43'], ['Amarelo','Preto'], true],
  ['Minimal White', 'Tênis branco minimalista, costura limpa. Versátil e elegante.', 'Minimalist white sneaker with clean stitching. Versatile and elegant.', 529, null, 'Casual', 33, ['1597045566677-8cf032ed6634'], ['37','38','39','40','41','42','43'], ['Branco'], false],
]

// [product, name, rating, comment_pt, comment_en]
const BASE_REVIEWS = [
  ['Velocità Pro', 'Rafael M.', 5, 'Absurdo de confortável, corri 10k sem sentir.', 'Insanely comfortable, ran 10k without even noticing.'],
  ['Velocità Pro', 'Bia S.', 4, 'Lindo e leve. Veio meio justo, peça meio número acima.', 'Beautiful and light. Runs a bit tight, order half a size up.'],
  ['Street King High', 'Jonas P.', 5, 'Firmeza no tornozelo perfeita pro basquete.', 'Perfect ankle support for basketball.'],
  ['Daily Canvas', 'Carla T.', 5, 'Custo-benefício imbatível, uso todo dia.', 'Unbeatable value, I wear them every day.'],
  ['Cloud Walker', 'Diego L.', 4, 'Macio demais, parece travesseiro no pé.', 'So soft, feels like a pillow on your feet.'],
  ['Retro 84', 'Marina G.', 5, 'Estiloso e cheio de personalidade, recebi vários elogios.', 'Stylish and full of character, got tons of compliments.'],
  ['Marathon Elite', 'Henrique V.', 5, 'Rápido de verdade, vale cada centavo.', 'Genuinely fast, worth every penny.'],
  ['Urban Suede', 'Tiago R.', 4, 'Camurça top, só cuidar pra não sujar.', 'Great suede, just be careful not to get it dirty.'],
]

function seedProducts() {
  return BASE_PRODUCTS.map((p, i) => ({
    id: 'p' + (i + 1), nome: p[0], descricao: p[1], descricao_en: p[2], preco: p[3], preco_promo: p[4], categoria: p[5],
    estoque: p[6], imagens: p[7].map(img), tamanhos: p[8], cores: p[9], destaque: p[10], ativo: true,
    created_at: new Date().toISOString(),
  }))
}
function seedReviews(products) {
  return BASE_REVIEWS.map(([prod, nome, nota, comentario, comentario_en]) => ({
    id: uid(), product_id: products.find((x) => x.nome === prod)?.id, nome, nota, comentario, comentario_en,
    criado_em: new Date().toISOString(),
  }))
}

function loadProducts() {
  let p = read(LS_PRODUCTS, null)
  if (!p) { p = seedProducts(); write(LS_PRODUCTS, p) }
  return p
}
function loadReviews() {
  let r = read(LS_REVIEWS, null)
  if (!r) { r = seedReviews(loadProducts()); write(LS_REVIEWS, r) }
  return r
}
const saveProducts = (p) => write(LS_PRODUCTS, p)
const NAMES = ['Bruno', 'Diego', 'Felipe', 'Gustavo', 'Heitor', 'Igor', 'João', 'Lucas', 'Marcelo', 'Otávio', 'Rafael', 'Tiago', 'Vitor', 'André']
function seedOrders(products) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const orders = []
  for (let i = 0; i < 38; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - rint(0, 29)); d.setHours(rint(9, 21), rint(0, 59), 0, 0)
    const chosen = [...products].sort(() => Math.random() - 0.5).slice(0, rint(1, 3))
    let subtotal = 0
    const itens = chosen.map((p) => {
      const qtd = rint(1, 2)
      const pu = p.preco_promo && p.preco_promo < p.preco ? p.preco_promo : p.preco
      subtotal += pu * qtd
      return { id: uid(), product_id: p.id, produto_nome: p.nome, qtd, preco_unit: pu, tamanho: p.tamanhos?.[0] ?? null, cor: p.cores?.[0] ?? null }
    })
    const frete = subtotal >= 399 ? 0 : 29.9
    const total = Math.round((subtotal + frete) * 100) / 100
    const r = Math.random()
    const status = r < 0.12 ? 'pendente' : r < 0.55 ? 'enviado' : 'pago'
    orders.push({
      id: uid(), status, criado_em: d.toISOString(),
      cliente_nome: `${NAMES[rint(0, NAMES.length - 1)]} ${String.fromCharCode(65 + rint(0, 25))}.`,
      email: 'cliente@email.com', telefone: null, endereco: null,
      subtotal: Math.round(subtotal * 100) / 100, desconto: 0, frete, cep: null,
      total, cupom: null, user_email: null, itens,
    })
  }
  return orders.sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em))
}
function loadOrders() {
  let o = read(LS_ORDERS, null)
  if (!o) { o = seedOrders(loadProducts()); write(LS_ORDERS, o) }
  return o
}
const saveOrders = (o) => write(LS_ORDERS, o)

const COUPONS = [{ codigo: 'PISADA10', desconto_pct: 10, ativo: true }]

export const demo = {
  // produtos
  listProducts: async ({ categoria, busca, destaque, activeOnly = true } = {}) => {
    let list = loadProducts()
    if (activeOnly) list = list.filter((p) => p.ativo)
    if (destaque) list = list.filter((p) => p.destaque)
    if (categoria && categoria !== 'todos') list = list.filter((p) => p.categoria === categoria)
    if (busca?.trim()) {
      const q = busca.toLowerCase()
      list = list.filter((p) => p.nome.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q))
    }
    const reviews = loadReviews()
    return list.map((p) => ({ ...p, reviews: reviews.filter((r) => r.product_id === p.id).map((r) => ({ nota: r.nota })) }))
  },
  getProduct: async (id) => loadProducts().find((p) => p.id === id) ?? null,
  createProduct: async (data) => {
    const row = { id: uid(), ativo: true, destaque: false, estoque: 0, imagens: [], tamanhos: [], cores: [], created_at: new Date().toISOString(), ...data }
    saveProducts([...loadProducts(), row]); return row
  },
  updateProduct: async (id, patch) => {
    const next = loadProducts().map((p) => (p.id === id ? { ...p, ...patch } : p)); saveProducts(next)
    return next.find((p) => p.id === id)
  },
  deleteProduct: async (id) => saveProducts(loadProducts().filter((p) => p.id !== id)),

  // cupom
  validateCoupon: async (codigo) => COUPONS.find((c) => c.ativo && c.codigo.toUpperCase() === String(codigo).trim().toUpperCase()) ?? null,

  // reviews
  listReviews: async (productId) => loadReviews().filter((r) => r.product_id === productId).sort((a, b) => new Date(b.criado_em) - new Date(a.criado_em)),
  createReview: async (review) => {
    const row = { id: uid(), criado_em: new Date().toISOString(), ...review }
    write(LS_REVIEWS, [row, ...loadReviews()]); return row
  },

  // pedidos
  createOrder: async (payload) => {
    const order = {
      id: uid(), status: 'pendente', criado_em: new Date().toISOString(),
      cliente_nome: payload.cliente_nome, email: payload.email, telefone: payload.telefone,
      endereco: payload.endereco, subtotal: payload.subtotal, desconto: payload.desconto || 0,
      frete: payload.frete || 0, cep: payload.cep || null,
      total: payload.total, cupom: payload.cupom || null,
      user_email: payload.user_email || null, itens: payload.itens,
    }
    saveOrders([order, ...loadOrders()]); return order
  },
  listMyOrders: async (email) => loadOrders().filter((o) => o.user_email && o.user_email === email),
  markPaid: async (orderId) => {
    const orders = loadOrders()
    const order = orders.find((o) => o.id === orderId)
    if (!order) throw new Error('Pedido não encontrado.')
    if (order.status === 'pendente') {
      order.status = 'pago'
      const products = loadProducts()
      saveProducts(products.map((p) => {
        const it = order.itens.find((i) => i.product_id === p.id)
        return it ? { ...p, estoque: Math.max(0, p.estoque - it.qtd) } : p
      }))
      saveOrders(orders)
    }
    return order
  },
  listOrders: async () => loadOrders(),
  updateOrderStatus: async (id, status) => {
    const orders = loadOrders().map((o) => (o.id === id ? { ...o, status } : o)); saveOrders(orders)
  },

  // auth
  signIn: async (email, password) => {
    if (email?.trim().toLowerCase() === 'dono@pisada.com' && password === 'pisada123') {
      const s = { user: { email: 'dono@pisada.com' }, demo: true }; write(LS_SESSION, s); return s
    }
    throw codedError('err.invalidCredentialsDemo', 'E-mail ou senha inválidos. (demo: dono@pisada.com / pisada123)')
  },
  signOut: async () => write(LS_SESSION, null),
  getSession: async () => read(LS_SESSION, null),

  // auth de cliente (demo)
  customerSignUp: async ({ nome, email, senha }) => {
    const e = String(email).trim().toLowerCase()
    if (!nome?.trim() || !e || !senha) throw codedError('err.fillSignup', 'Preencha nome, e-mail e senha.')
    const customers = read(LS_CUSTOMERS, [])
    if (customers.some((c) => c.email === e)) throw codedError('err.emailExists', 'Já existe uma conta com esse e-mail.')
    const customer = { nome: nome.trim(), email: e }
    write(LS_CUSTOMERS, [...customers, { ...customer, senha }])
    write(LS_CUSTOMER, customer)
    return customer
  },
  customerSignIn: async (email, senha) => {
    const e = String(email).trim().toLowerCase()
    const found = read(LS_CUSTOMERS, []).find((c) => c.email === e && c.senha === senha)
    if (!found) throw codedError('err.invalidCredentials', 'E-mail ou senha inválidos.')
    const customer = { nome: found.nome, email: found.email }
    write(LS_CUSTOMER, customer)
    return customer
  },
  customerSignOut: async () => write(LS_CUSTOMER, null),
  getCustomer: async () => read(LS_CUSTOMER, null),
}
