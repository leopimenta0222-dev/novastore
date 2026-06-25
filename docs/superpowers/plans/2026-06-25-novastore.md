# NovaStore (Pisada) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** E-commerce completo para a loja fictícia de tênis "Pisada" — catálogo, carrinho, checkout com pagamento (Stripe teste + fallback simulado), e painel do dono (produtos com upload de imagem + pedidos).

**Architecture:** SPA React 19 (Vite) com loja pública + painel protegido (Supabase Auth). Camada `src/lib/db` com modo demo (localStorage) quando não há Supabase. Pedido criado via RPC; pagamento Stripe Checkout por função serverless `/api/*` (servida localmente por middleware do Vite), com checkout simulado quando não há `STRIPE_SECRET_KEY`. Carrinho/favoritos em localStorage.

**Tech Stack:** React 19, Vite, Tailwind v4, React Router, TanStack Query, react-hook-form + zod, date-fns, lucide-react, Supabase (Postgres+Auth+RLS+Storage), Stripe (serverless). JavaScript (JSX).

**Testing:** TDD para helpers puros (preços, cupom, carrinho); verificação da UI/fluxo no navegador (Playwright/Chrome). Commits frequentes.

---

## File Structure
```
novastore/
├─ vercel.json                      # SPA rewrites + funções /api
├─ api/ create-checkout-session.js  confirm-order.js     # serverless (Stripe)
├─ supabase/migrations/0001_schema.sql 0002_rls.sql 0003_functions.sql  seed.sql
├─ src/
│  ├─ main.jsx App.jsx index.css
│  ├─ lib/ supabase.js  format.js  pricing.js  payments.js
│  │   └─ db/ products.js orders.js coupons.js reviews.js auth.js demo.js
│  ├─ context/ CartProvider.jsx FavoritesProvider.jsx AuthProvider.jsx ToastProvider.jsx
│  ├─ hooks/ data.js
│  ├─ components/ ui.jsx Modal.jsx StoreHeader.jsx Footer.jsx ProductCard.jsx
│  │             Stars.jsx ImageUploader.jsx ProtectedRoute.jsx OwnerLayout.jsx
│  ├─ layouts/ StoreLayout.jsx
│  └─ pages/ store/ Home Catalog Product Cart Checkout OrderConfirmed Favorites
│           owner/  Login Orders Products
└─ README.md
```

---

## Phase 0 — Foundation

### Task 0.1: Scaffold + deps
- [ ] Scaffold Vite React (manual, reaproveitando padrão dos projetos anteriores).
- [ ] `npm i react-router-dom @supabase/supabase-js @tanstack/react-query react-hook-form @hookform/resolvers zod date-fns lucide-react stripe`
- [ ] `npm i -D vite @vitejs/plugin-react tailwindcss @tailwindcss/vite vitest`
- [ ] `vercel.json`: `{ "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }] }` (mantém /api fora do rewrite SPA). Commit: `chore: scaffold`.

### Task 0.2: Tokens (Asphalt + Heat) + fontes
**Files:** `index.html`, `src/index.css`
- [ ] Fontes: **Archivo** (600,700,800) + **Hanken Grotesk** (400–600).
- [ ] `src/index.css`:
```css
@import "tailwindcss";
@theme {
  --color-ink: #15110f;
  --color-surface: #1f1a17;
  --color-surface-2: #2a221d;
  --color-line: #2f2620;
  --color-text: #f0ebe6;
  --color-muted: #9a8a7d;
  --color-faint: #6b5d52;
  --color-accent: #ff5a1f;
  --font-display: "Archivo", sans-serif;
  --font-body: "Hanken Grotesk", system-ui, sans-serif;
}
body { background: var(--color-ink); color: var(--color-text); font-family: var(--font-body); -webkit-font-smoothing: antialiased; }
h1,h2,h3,h4 { font-family: var(--font-display); font-weight: 700; line-height: 1.05; }
.tnum { font-variant-numeric: tabular-nums; }
@keyframes rise { from {opacity:0;transform:translateY(10px)} to {opacity:1;transform:translateY(0)} }
.reveal { animation: rise .5s cubic-bezier(.22,1,.36,1) both; }
@media (prefers-reduced-motion: reduce){ *{animation-duration:.001ms!important;transition-duration:.001ms!important} }
```
- [ ] Commit: `style: tokens asphalt & heat`.

### Task 0.3: Supabase client + payments flag + env
**Files:** `src/lib/supabase.js`, `.env.example`
- [ ] `supabase.js`: exporta `supabase`, `isSupabaseConfigured` (padrão dos outros projetos).
- [ ] `.env.example`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PAYMENTS` (`simulado`|`stripe`), e (servidor) `STRIPE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] `src/lib/payments.js`: `export const PAYMENT_MODE = import.meta.env.VITE_PAYMENTS === 'stripe' ? 'stripe' : 'simulado'`.
- [ ] Commit: `feat: supabase client + payments flag`.

---

## Phase 1 — Banco de dados

### Task 1.1: Schema
**Files:** `supabase/migrations/0001_schema.sql`
```sql
create extension if not exists pgcrypto;
create table products (
  id uuid primary key default gen_random_uuid(),
  nome text not null, descricao text, preco numeric(10,2) not null check (preco>=0),
  preco_promo numeric(10,2), categoria text not null default 'Geral', estoque int not null default 0,
  imagens text[] not null default '{}', tamanhos text[] not null default '{}', cores text[] not null default '{}',
  destaque boolean not null default false, ativo boolean not null default true, created_at timestamptz not null default now()
);
create table coupons ( codigo text primary key, desconto_pct int not null check (desconto_pct between 1 and 90), ativo boolean not null default true );
create table orders (
  id uuid primary key default gen_random_uuid(),
  cliente_nome text not null, email text not null, telefone text, endereco jsonb,
  subtotal numeric(10,2) not null, desconto numeric(10,2) not null default 0, total numeric(10,2) not null,
  cupom text, status text not null default 'pendente' check (status in ('pendente','pago','enviado','cancelado')),
  stripe_session_id text, criado_em timestamptz not null default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id), produto_nome text not null,
  qtd int not null check (qtd>0), preco_unit numeric(10,2) not null, tamanho text, cor text
);
create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  nome text not null, nota int not null check (nota between 1 and 5), comentario text, criado_em timestamptz not null default now()
);
create index on order_items(order_id);
create index on reviews(product_id);
create index on products(categoria);
```
- [ ] Commit: `feat(db): schema`.

### Task 1.2: RLS + Storage
**Files:** `0002_rls.sql`
- [ ] Habilitar RLS. Policies:
```sql
alter table products enable row level security;
alter table coupons enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table reviews enable row level security;

create policy pr_read on products for select using (true);
create policy co_read on coupons for select using (true);
create policy rv_read on reviews for select using (true);
create policy rv_insert on reviews for insert with check (true);
create policy or_insert on orders for insert with check (true);
create policy oi_insert on order_items for insert with check (true);

create policy pr_owner on products for all to authenticated using (true) with check (true);
create policy co_owner on coupons for all to authenticated using (true) with check (true);
create policy or_owner on orders for all to authenticated using (true) with check (true);
create policy oi_owner on order_items for all to authenticated using (true) with check (true);
create policy rv_owner on reviews for all to authenticated using (true) with check (true);
```
- [ ] Comentar no arquivo: criar bucket público `produtos` no painel (Storage) para upload de imagens.
- [ ] Commit: `feat(db): rls + nota storage`.

### Task 1.3: RPCs (criar pedido, marcar pago, validar cupom)
**Files:** `0003_functions.sql`
- [ ] `create_order(p jsonb) returns orders` — insere order (status `pendente`) + order_items a partir do payload `{cliente_nome,email,telefone,endereco,subtotal,desconto,total,cupom,itens:[{product_id,produto_nome,qtd,preco_unit,tamanho,cor}]}`; retorna a order.
- [ ] `mark_order_paid(p_order_id uuid, p_session text default null) returns orders` — se status `pendente`: seta `pago`, grava `stripe_session_id`, **baixa o estoque** de cada item (sem ir abaixo de 0); idempotente; retorna a order.
- [ ] `apply_coupon(p_codigo text) returns coupons` — retorna o cupom ativo (ou nada).
- [ ] `grant execute` para `anon, authenticated` em todas.
- [ ] Commit: `feat(db): rpcs pedido/cupom`.

### Task 1.4: Seed
**Files:** `supabase/seed.sql`
- [ ] 14 tênis com `imagens` (Unsplash), categorias (Corrida, Casual, Basquete, Skate), `tamanhos` {37,38,39,40,41,42,43,44}, `cores`, alguns `destaque` e `preco_promo`.
- [ ] Cupom `PISADA10` (10%). 6–8 reviews espalhadas.
- [ ] Commit: `feat(db): seed catálogo`.

---

## Phase 2 — Dados, helpers, contexts

### Task 2.1: Helpers puros (pricing, cart) — TDD
**Files:** `src/lib/pricing.js`, `src/lib/format.js`, testes
- [ ] `format.js`: `formatBRL` (NBSP normalizado), `formatDate`.
- [ ] `pricing.js` (TDD):
  - `precoFinal(p)` → `preco_promo` se válido (>0 e < preco), senão `preco`.
  - `cartSubtotal(items)` → soma `precoUnit*qtd`.
  - `couponDiscount(subtotal, pct)` → `round(subtotal*pct/100)`.
  - `cartKey(item)` → `${product_id}|${tamanho||''}|${cor||''}`.
  - `avgRating(reviews)` → média arredondada a 1 casa (0 se vazio).
- [ ] Testes: `precoFinal({preco:100,preco_promo:80})===80`; `couponDiscount(200,10)===20`; `avgRating([{nota:4},{nota:5}])===4.5`.
- [ ] `npm test` verde. Commit: `feat: pricing helpers + testes`.

### Task 2.2: Camada de dados + demo
**Files:** `src/lib/db/*`, `src/hooks/data.js`
- [ ] `db/products.js`: list (filtros categoria/busca/destaque), getById, create, update, remove.
- [ ] `db/orders.js`: `createOrder(payload)` (rpc `create_order` / demo), `markPaid(orderId, session)` (rpc `mark_order_paid` / demo, **baixa estoque**), `listOrders`, `updateStatus`.
- [ ] `db/coupons.js`: `validate(codigo)` (rpc `apply_coupon` / demo).
- [ ] `db/reviews.js`: `listByProduct(id)`, `create(review)`.
- [ ] `db/auth.js`: padrão dos outros. Demo: `dono@pisada.com` / `pisada123`.
- [ ] `db/demo.js`: catálogo (14 tênis), cupom, reviews, orders em localStorage; espelha todas as ops + baixa de estoque no markPaid.
- [ ] Storage upload: `db/products.js` `uploadImagem(file)` → Supabase Storage bucket `produtos` (real) / retorna objectURL ou exige URL (demo).
- [ ] Hooks TanStack: `useProducts`, `useProduct`, `useProductMutations`, `useOrders`, `useUpdateOrderStatus`, `useReviews`.
- [ ] Commit: `feat(data): camada db + demo`.

### Task 2.3: Contexts (carrinho, favoritos, auth, toast)
**Files:** `src/context/*`
- [ ] `CartProvider` (localStorage `ns.cart`): `items`, `add(product, {tamanho,cor,qtd})`, `setQty(key,qtd)`, `remove(key)`, `clear()`, `count`, `subtotal`. Usa `cartKey`.
- [ ] `FavoritesProvider` (localStorage `ns.favs`): `ids` (set), `toggle(id)`, `has(id)`, `count`.
- [ ] `AuthProvider` (padrão), `ToastProvider` (padrão dos outros projetos).
- [ ] Commit: `feat: contexts carrinho/favoritos/auth/toast`.

---

## Phase 3 — App shell

### Task 3.1: UI primitives + Stars
**Files:** `src/components/ui.jsx`, `src/components/Stars.jsx`
- [ ] `ui.jsx`: `cx`, `Button` (solid/outline/ghost/subtle/danger no `--accent`), `Card`, `Input`, `Select`, `Textarea`, `Field`, `Badge`, `Spinner`, `Loading`, `Skeleton`, `Container`, `EmptyState`.
- [ ] `Stars.jsx`: exibe nota (estrelas cheias/vazias) e modo interativo (escolher nota).
- [ ] Commit: `feat(ui): primitives + stars`.

### Task 3.2: StoreHeader + Footer + layouts + rotas
**Files:** `StoreHeader.jsx Footer.jsx`, `layouts/StoreLayout.jsx`, `OwnerLayout.jsx`, `ProtectedRoute.jsx`, `App.jsx`, `main.jsx`
- [ ] `StoreHeader`: logo PISADA, nav (Início, Tênis, categorias), busca, **ícone de favoritos (badge)** e **carrinho (badge `count`)**. Sticky, mobile com menu.
- [ ] `Footer`: institucional + “Área do lojista”.
- [ ] `StoreLayout` (header+footer+Outlet), `OwnerLayout` (sidebar: Pedidos, Produtos, sair), `ProtectedRoute`.
- [ ] Rotas: `/`, `/produtos`, `/produto/:id`, `/favoritos`, `/carrinho`, `/checkout`, `/pedido-confirmado`; `/painel/login`, `/painel`, `/painel/produtos`.
- [ ] `main.jsx`: providers (QueryClient, Router, Auth, Cart, Favorites, Toast).
- [ ] Commit: `feat: shell + rotas`.

### Task 3.3: ProductCard
**Files:** `src/components/ProductCard.jsx`
- [ ] Foto, nome, categoria, **preço (com promo riscado)**, média de estrelas, **coração de favoritar**, link pro produto. Hover suave. Commit.

---

## Phase 4 — Loja (catálogo)

### Task 4.1: Home `/`
**Files:** `src/pages/store/Home.jsx`
- [ ] Hero (Asphalt+Heat), atalhos de categoria, grade de **destaques** (`useProducts({destaque:true})`), banner de cupom. Verificar no navegador. Commit.

### Task 4.2: Catálogo `/produtos`
**Files:** `src/pages/store/Catalog.jsx`
- [ ] Filtro por categoria (chips) + busca + ordenação (relevância/preço); grade de `ProductCard`. Estados vazio/skeleton. Commit.

### Task 4.3: Produto `/produto/:id`
**Files:** `src/pages/store/Product.jsx`
- [ ] Galeria de fotos, nome, preço, descrição, **seleção de tamanho e cor** (obrigatória se houver), quantidade, **adicionar ao carrinho** (toast), favoritar. Bloco de **avaliações** (média + estrelas + lista) e form para enviar avaliação. Verificar no navegador. Commit.

---

## Phase 5 — Carrinho + cupom

### Task 5.1: Carrinho `/carrinho`
**Files:** `src/pages/store/Cart.jsx`
- [ ] Lista de itens (foto, nome, tamanho/cor, qtd com steppers, remover), **campo de cupom** (valida via `coupons.validate`), resumo (subtotal, desconto, total), botão “Finalizar compra” → `/checkout`. Carrinho vazio = empty state. Commit.

---

## Phase 6 — Checkout + pagamento

### Task 6.1: Funções serverless (Stripe)
**Files:** `api/create-checkout-session.js`, `api/confirm-order.js`, `vite.config.js` (middleware dev)
- [ ] `create-checkout-session.js` (Node/Vercel): usa `stripe` + `STRIPE_SECRET_KEY`; recebe `{ order_id, itens:[{nome,preco,qtd}], origin }`; cria Checkout Session (`mode:'payment'`, `line_items` em centavos, `metadata.order_id`, `success_url=${origin}/pedido-confirmado?session_id={CHECKOUT_SESSION_ID}`, `cancel_url=${origin}/carrinho`); responde `{ url }`.
- [ ] `confirm-order.js`: recebe `session_id`; recupera a sessão no Stripe; se `payment_status==='paid'`, chama Supabase RPC `mark_order_paid(metadata.order_id, session_id)` (com `SUPABASE_SERVICE_ROLE_KEY`); responde `{ order }`.
- [ ] `vite.config.js`: plugin `configureServer` que roteia `/api/create-checkout-session` e `/api/confirm-order` para os handlers (req/res adaptados), para testar no `npm run dev`.
- [ ] Commit: `feat(api): stripe checkout + confirm`.

### Task 6.2: Checkout `/checkout`
**Files:** `src/pages/store/Checkout.jsx`
- [ ] Form (nome, email, telefone, CEP, endereço) validado (zod) + resumo do pedido + cupom.
- [ ] Ao confirmar: cria a order (`pendente`) com itens via `orders.createOrder`.
  - **PAYMENT_MODE==='stripe'**: `POST /api/create-checkout-session` → redireciona pra `url`.
  - **simulado**: abre tela de pagamento de teste (form de cartão `4242 4242 4242 4242`, validação de formato, “processando” ~1.5s) → `orders.markPaid(orderId)` → navega `/pedido-confirmado?order=ID`.
- [ ] Commit: `feat: checkout + pagamento`.

### Task 6.3: Pedido confirmado `/pedido-confirmado`
**Files:** `src/pages/store/OrderConfirmed.jsx`
- [ ] Se `session_id` (Stripe): chama `/api/confirm-order` → mostra pedido pago. Se `order` (simulado): busca a order. Limpa o carrinho. Mostra resumo + número do pedido. Estados de erro. Verificar no navegador (fluxo simulado completo). Commit.

---

## Phase 7 — Painel do dono

### Task 7.1: Login `/painel/login`
- [ ] Form email/senha (Supabase Auth), demo pré-preenchido `dono@pisada.com`/`pisada123`. Commit.

### Task 7.2: Pedidos `/painel`
**Files:** `src/pages/owner/Orders.jsx`
- [ ] Lista de pedidos (cliente, data, total, status) com filtro por status; expandir pra ver itens; **alterar status** (pendente→pago→enviado). Commit.

### Task 7.3: Produtos `/painel/produtos` (CRUD + upload)
**Files:** `src/pages/owner/Products.jsx`, `src/components/ImageUploader.jsx`
- [ ] Tabela + modal de form (nome, descrição, preço, promo, categoria, estoque, tamanhos, cores, destaque, ativo).
- [ ] `ImageUploader`: real = `<input type=file>` → `uploadImagem` (Storage) → adiciona URL; demo = colar URL. Mostra miniaturas, remover.
- [ ] Verificar: cadastrar produto e ver aparecer na loja. Commit.

---

## Phase 8 — Favoritos

### Task 8.1: Favoritos `/favoritos`
**Files:** `src/pages/store/Favorites.jsx`
- [ ] Grade dos produtos favoritados (do `FavoritesProvider`), empty state. Commit.

---

## Phase 9 — Acabamento, deploy

### Task 9.1: Verificação ponta-a-ponta (navegador)
- [ ] Navegar catálogo → produto (escolher tamanho/cor) → add carrinho → aplicar cupom → checkout → pagamento simulado → pedido confirmado; painel: cadastrar produto com imagem e ver na loja; ver o pedido no painel e mudar status; favoritar; avaliar; mobile.

### Task 9.2: README + deploy
- [ ] README (o que é, stack, features, screenshots, como rodar, setup Supabase + Storage, setup Stripe teste, deploy Vercel com `/api`). GitHub via `gh`. Atualizar `00-PLANO-GERAL.md`.

---

## Self-review notes
- Cobertura do spec: identidade(0.2), stack(0.1/0.3), rotas(3.2), modelo de dados(1.1), RLS+storage(1.2), carrinho(2.3/5.1), checkout+pagamento(6.1–6.3), painel(7.1–7.3), extras(cupom 5.1; favoritos 2.3/3.3/8.1; avaliações 1.1/4.3), seed(1.4), pronto(9.1), deploy(9.2). ✔
- Sem placeholders nas partes críticas (SQL, tokens, pricing, fluxo de pagamento detalhado).
- Consistência: `create_order`/`mark_order_paid`/`apply_coupon`, `precoFinal`/`cartSubtotal`/`couponDiscount`/`cartKey`/`avgRating`, `PAYMENT_MODE` ('stripe'|'simulado'), demo login `dono@pisada.com`/`pisada123`, status `pendente|pago|enviado|cancelado`.
