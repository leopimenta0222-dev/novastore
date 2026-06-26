# 👟 NovaStore — Pisada

E-commerce completo de **tênis & streetwear**: catálogo, carrinho, checkout com pagamento
(Stripe em modo teste) e painel do dono pra gerenciar produtos e pedidos. Projeto de
portfólio construído como uma loja real — um dos trabalhos mais pedidos no freelance.

> **Demo ao vivo:** _(adicione o link da Vercel após o deploy)_
>
> **Loja:** navegue, adicione à sacola e finalize (pagamento de teste).
> **Painel do lojista:** `/painel/login` · `dono@pisada.com` / `pisada123`

![Home](docs/screenshots/01-home.png)

---

## ✨ Funcionalidades

**Loja (público)**
- Home com hero, categorias e produtos em destaque.
- Catálogo com **filtro por categoria, busca e ordenação**.
- Página de produto com galeria, **variações (tamanho/cor)**, **avaliações (estrelas)** e
  adicionar à sacola.
- **Carrinho** com quantidade e **cupom de desconto** (`PISADA10`).
- **Checkout** com dados + endereço e **pagamento** (Stripe teste ou simulado).
- **Favoritos (wishlist)** com página dedicada.
- Tela de pedido confirmado.

**Conta de cliente (2.0)**
- Cadastro/login do cliente e página **"Meus pedidos"** com histórico.
- No checkout, cliente logado já tem os dados pré-preenchidos.

**Loja — extras (2.0)**
- **Recomendados** na página do produto ("quem comprou também levou" + mesma categoria).
- **Frete por CEP** (faixa de região + frete grátis acima de R$ 399) no carrinho/checkout.
- **Busca com autocomplete** no topo (sugestões com foto e preço).

**Painel do dono (login)**
- **Visão geral (2.0):** faturamento, pedidos pagos, ticket médio, itens vendidos +
  gráfico de vendas e top produtos.
- **Produtos:** CRUD completo com **upload de imagem** (Supabase Storage), variações,
  destaque e estoque.
- **Pedidos:** lista com detalhes e **status editável** (pendente → pago → enviado).

| Produto | Checkout | Painel | Mobile |
|---|---|---|---|
| ![](docs/screenshots/02-produto.png) | ![](docs/screenshots/03-checkout.png) | ![](docs/screenshots/04-painel.png) | ![](docs/screenshots/05-mobile.png) |

**Novidades 2.0 — painel de métricas e conta de cliente:**

| Painel de métricas | Minha conta |
|---|---|
| ![](docs/screenshots/06-painel-metricas.png) | ![](docs/screenshots/07-minha-conta.png) |

---

## 🛠 Stack

- **Front:** React 19 + Vite + Tailwind CSS v4
- **Estado de servidor:** TanStack Query · **Formulários:** React Hook Form + Zod
- **Back:** Supabase (PostgreSQL + Auth + RLS + **Storage**)
- **Pagamento:** **Stripe Checkout** (modo teste) via **funções serverless** (`/api`)
- **Deploy:** Vercel

## 🧠 Destaques de arquitetura

- **Pedido atômico.** Finalizar o pedido cria a venda + itens e, ao confirmar o pagamento,
  **baixa o estoque** numa transação no Postgres (`mark_order_paid`).
- **Pagamento real (teste) com fallback.** Com `STRIPE_SECRET_KEY` configurada, o checkout
  usa o **Stripe Checkout** de verdade (cartão de teste `4242 4242 4242 4242`) via funções
  em `/api`; sem chave, cai num **checkout simulado** — então a demo funciona sempre-no-ar.
- **Modo demo sempre-no-ar.** Sem Supabase, a loja roda com catálogo local (localStorage):
  navegar, favoritar, comprar (simulado) e gerenciar tudo funciona. Com as variáveis, vira
  backend real sem mudar componente.

---

## 🚀 Rodando localmente

```bash
npm install
npm run dev      # http://localhost:5173 (já funciona em modo demo + checkout simulado)
npm run test     # testes (vitest)
npm run build
```

### Backend real (Supabase)
1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode: `supabase/migrations/0001_schema.sql`, `0002_rls.sql`,
   `0003_functions.sql` e `supabase/seed.sql`.
3. Em **Storage**, crie um bucket **público** chamado `produtos`.
4. Em **Authentication → Users**, crie o usuário do dono.
5. `.env`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

### Pagamento real (Stripe modo teste — grátis)
1. Crie conta no [stripe.com](https://stripe.com) (modo teste).
2. `.env`: `VITE_PAYMENTS=stripe`, `STRIPE_SECRET_KEY=sk_test_…`,
   `SUPABASE_SERVICE_ROLE_KEY=…` (usada só nas funções `/api`).
3. `npm run dev` — o checkout passa a usar o Stripe Checkout real (cartão `4242 4242 4242 4242`).

## 📦 Deploy (Vercel)
Importe o repositório na Vercel (Vite + funções `/api` detectadas). Configure as variáveis
acima. Sem `STRIPE_SECRET_KEY`/Supabase, a Vercel publica a demo em modo local.

---

Feito por **Leonardo Pimenta** · [github.com/leopimenta0222-dev](https://github.com/leopimenta0222-dev)
