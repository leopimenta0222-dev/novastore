# NovaStore 2.0 Upgrades Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar à NovaStore: conta de cliente + "meus pedidos", painel de métricas do dono, recomendados na página de produto, frete por CEP e busca com autocomplete.

**Architecture:** Tudo construído em **modo demo** (localStorage) agora; o SQL real (migration 0004) fica pronto pra ligar no deploy. Reusa a camada `db`, contexts e o design Asphalt+Heat. Helpers puros (frete, analytics, recomendação) com TDD.

**Tech Stack:** React 19, Vite, Tailwind v4, React Router, TanStack Query, Recharts (novo), Supabase, Stripe. JS.

**Testing:** TDD para `shipping`, `storeAnalytics`, `recommend`; verificação no navegador (demo).

---

## Phase 0 — Dep + SQL

### Task 0.1: Recharts
- [ ] `npm i recharts`. Commit: `chore: add recharts`.

### Task 0.2: Migration 0004 (aplicada no deploy)
**Files:** `supabase/migrations/0004_accounts.sql`
```sql
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','owner')),
  nome text, created_at timestamptz not null default now()
);
alter table profiles enable row level security;
drop policy if exists pf_self on profiles;
create policy pf_self on profiles for select using (id = auth.uid());

alter table orders add column if not exists user_id uuid references auth.users(id);
alter table orders add column if not exists frete numeric(10,2) not null default 0;
alter table orders add column if not exists cep text;

create or replace function is_owner() returns boolean
  language sql security definer set search_path = public as
  $$ select exists (select 1 from profiles where id = auth.uid() and role = 'owner') $$;

-- Refina RLS de orders: dono vê tudo; cliente vê os próprios; anon/cliente insere
drop policy if exists or_owner on orders;
drop policy if exists or_insert on orders;
create policy or_select on orders for select using (is_owner() or user_id = auth.uid());
create policy or_write  on orders for all to authenticated using (is_owner()) with check (true);
create policy or_insert on orders for insert with check (true);
create index if not exists orders_user_idx on orders(user_id);
```
- [ ] Comentar: após criar o usuário dono, rodar `update profiles set role='owner' where id='<uid-do-dono>'`.
- [ ] Commit: `feat(db): contas de cliente + rls por papel (0004)`.

---

## Phase 1 — Helpers puros (TDD)

### Task 1.1: shipping.js
**Files:** `src/lib/shipping.js`, `src/lib/shipping.test.js`
- [ ] **Teste primeiro:**
```js
import { shippingFor, FREE_SHIPPING } from './shipping'
test('SP capital', () => { const s = shippingFor('01310-100', 100); expect(s.valor).toBe(19.9); expect(s.prazo).toBe(2) })
test('RS', () => expect(shippingFor('90000-000', 100).valor).toBe(34.9))
test('frete grátis acima do limite', () => expect(shippingFor('90000-000', FREE_SHIPPING).valor).toBe(0))
test('cep inválido', () => expect(shippingFor('123', 100)).toBeNull())
```
- [ ] Implementar:
```js
export const FREE_SHIPPING = 399
const TABLE = {
  '0': ['São Paulo (capital)', 19.9, 2], '1': ['São Paulo (interior)', 24.9, 3],
  '2': ['Rio / Espírito Santo', 29.9, 4], '3': ['Minas Gerais', 29.9, 4],
  '4': ['Bahia / Sergipe', 34.9, 6], '5': ['Nordeste', 39.9, 7],
  '6': ['Norte', 44.9, 9], '7': ['Centro-Oeste', 34.9, 5],
  '8': ['Paraná / Santa Catarina', 29.9, 4], '9': ['Rio Grande do Sul', 34.9, 5],
}
export function shippingFor(cep, subtotal = 0) {
  const d = String(cep || '').replace(/\D/g, '')
  if (d.length < 8) return null
  const [regiao, valor, prazo] = TABLE[d[0]] || ['Brasil', 39.9, 8]
  if (Number(subtotal) >= FREE_SHIPPING) return { regiao, valor: 0, prazo, gratis: true }
  return { regiao, valor, prazo, gratis: false }
}
```
- [ ] `npm test` verde. Commit: `feat: frete por CEP + testes`.

### Task 1.2: storeAnalytics.js
**Files:** `src/lib/storeAnalytics.js`, teste
- [ ] Funções (a partir de pedidos com `itens`): `paidOrders`, `revenueTotal`, `ordersCount`, `avgTicket`, `itemsSold`, `revenueByDay(orders, from, to)`, `topProducts(orders, n)`. Pagos = status `pago` ou `enviado`.
- [ ] Testes: `revenueTotal` soma só pagos; `avgTicket` vazio = 0; `topProducts` ordena por receita.
- [ ] Commit: `feat: store analytics + testes`.

### Task 1.3: recommend.js
**Files:** `src/lib/recommend.js`, teste
- [ ] `sameCategory(products, product, n)` e `alsoBought(orders, productId, products, n)` (co-ocorrência nos `itens`).
- [ ] Teste de `alsoBought` com 2 pedidos.
- [ ] Commit: `feat: recomendação + testes`.

---

## Phase 2 — Conta de cliente

### Task 2.1: Auth de cliente (demo + roteamento)
**Files:** `src/lib/db/customerAuth.js`, `src/lib/db/demo.js` (add), `src/context/CustomerAuthProvider.jsx`
- [ ] `demo.js`: `customerSignUp({nome,email,senha})`, `customerSignIn(email,senha)` (valida em `ns.customers`), `customerSignOut`, `getCustomer` (`ns.customer`). `createOrder` aceita `user_email` e grava no pedido; `listMyOrders(email)` filtra por `user_email`.
- [ ] `customerAuth.js`: roteia demo ↔ Supabase (`supabase.auth.signUp/signInWithPassword`; cria `profiles` no signup).
- [ ] `CustomerAuthProvider`: `{ customer, loading, signUp, signIn, signOut }`.
- [ ] `main.jsx`: envolver com `CustomerAuthProvider`.
- [ ] Commit: `feat: auth de cliente (demo + supabase)`.

### Task 2.2: orders.listMyOrders + checkout prefill
**Files:** `src/lib/db/orders.js`, `src/pages/store/Checkout.jsx`
- [ ] `orders.js`: `listMyOrders(customer)` (demo por email; real por `user_id`). `createOrder` inclui `user_email`/`user_id`, `frete`, `cep`.
- [ ] Checkout: se `customer` logado, pré-preenche nome/email; inclui `user_email` no payload.
- [ ] Commit: `feat: meus pedidos + checkout prefill`.

### Task 2.3: Páginas de cliente + header
**Files:** `src/pages/store/CustomerLogin.jsx`, `src/pages/store/Account.jsx`, `src/components/StoreHeader.jsx`, `App.jsx`
- [ ] `CustomerLogin` (`/entrar`): toggle Login/Cadastro (nome só no cadastro). Demo dica: cria conta na hora.
- [ ] `Account` (`/conta`): protegida por `customer`; lista "Meus pedidos" (status, itens, total). Botão sair.
- [ ] Header: ícone de conta (User) → `/conta` se logado, `/entrar` se não.
- [ ] Rotas em `App.jsx`. Verificar no navegador. Commit: `feat: paginas de conta + header`.

---

## Phase 3 — Painel de métricas (dono)

### Task 3.1: Visão geral
**Files:** `src/pages/owner/Overview.jsx`, `src/components/OwnerLayout.jsx` (link), `App.jsx`
- [ ] Rota `/painel/visao-geral` (primeiro item do menu): cards (faturamento, pedidos pagos, ticket médio, itens vendidos) + `AreaChart` de vendas/dia (Recharts) + lista top produtos + contagem por status. Usa `storeAnalytics` sobre `useOrders()`.
- [ ] Sidebar do `OwnerLayout`: adicionar "Visão geral" (ícone BarChart3) antes de Pedidos.
- [ ] Verificar no navegador. Commit: `feat: painel de metricas`.

---

## Phase 4 — Recomendados + polimentos

### Task 4.1: Recomendados na página de produto
**Files:** `src/components/RecommendedProducts.jsx`, `src/pages/store/Product.jsx`
- [ ] `RecommendedProducts`: recebe `product`; usa `useProducts()` + `useOrders()` (demo) → `alsoBought` e `sameCategory`; grade de `ProductCard`. Esconde se vazio.
- [ ] `Product.jsx`: render `<RecommendedProducts product={product} />` no fim.
- [ ] Commit: `feat: recomendados`.

### Task 4.2: Frete por CEP no carrinho/checkout
**Files:** `src/pages/store/Cart.jsx`, `src/pages/store/Checkout.jsx`, `src/context/CartProvider.jsx`
- [ ] `CartProvider`: estado `frete` + `setFreteCep(cep)` (usa `shippingFor(cep, subtotal)`, persiste cep). `total = subtotal - desconto + frete`.
- [ ] Cart: campo CEP → calcula frete (mostra região/prazo/valor ou "Grátis"); inclui no resumo.
- [ ] Checkout: usa o `cep`/`frete` do carrinho; envia no pedido. CEP do form sincroniza.
- [ ] Verificar. Commit: `feat: frete por CEP`.

### Task 4.3: Busca com autocomplete
**Files:** `src/components/SearchAutocomplete.jsx`, `src/components/StoreHeader.jsx`
- [ ] `SearchAutocomplete`: input + dropdown com até 6 produtos que casam (debounce 200ms via `useProducts({busca})`), foto + nome + preço, clique → `/produto/:id`; Enter → `/produtos?busca=`. Fecha ao clicar fora.
- [ ] Substituir o input de busca do header por esse componente (desktop e mobile).
- [ ] Verificar. Commit: `feat: busca autocomplete`.

---

## Phase 5 — Acabamento

### Task 5.1: Verificação ponta-a-ponta (demo)
- [ ] Criar conta cliente → comprar → ver em /conta; /painel/visao-geral com gráfico; recomendados na página de produto; frete por CEP no checkout entrando no total; autocomplete sugerindo; mobile; build + testes.

### Task 5.2: README + commit
- [ ] Atualizar README (novas features). Commit. (Deploy junto com o geral.)

---

## Self-review
- Cobertura: conta cliente (2.1–2.3 + SQL 0.2), meus pedidos (2.2/2.3), métricas (1.2/3.1), recomendados (1.3/4.1), frete (1.1/4.2), busca (4.3). ✔
- Sem placeholders nas partes críticas (SQL, shipping, helpers).
- Consistência: `shippingFor(cep, subtotal)`, `listMyOrders`, `is_owner()`, `user_email`(demo)/`user_id`(real), `paidOrders`=status pago|enviado, `CustomerAuthProvider`. Demo cliente em `ns.customer`/`ns.customers`.
