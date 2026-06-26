# NovaStore 2.0 — Upgrades · Design / Spec

> Evolução da loja Pisada para um e-commerce mais completo. Data: 2026-06-25.
> **Estratégia:** construir tudo em **modo demo** (localStorage) agora; o Supabase real
> (migrations + auth de cliente) é ligado junto com o deploy geral dos projetos.

## Objetivo
Subir o nível da NovaStore com recursos que sinalizam senioridade: conta de cliente,
painel de métricas, recomendações e polimentos (frete/busca). Sem quebrar a demo
sempre-no-ar.

## 1. Conta de cliente + "Meus pedidos"
- **Auth de cliente** separado do dono. Demo: sessão local (cadastro/login em localStorage).
  Real (no deploy): Supabase Auth + tabela `profiles(role)`.
- **Separação dono × cliente por papel:** RLS refinada — cliente lê só os próprios pedidos
  (`orders.user_id = auth.uid()`); dono (`role = 'owner'`) mantém acesso total. Checkout de
  convidado continua funcionando (pedido sem `user_id`).
- **`/conta`** — "Meus pedidos" (histórico com status). No checkout, cliente logado já tem
  nome/email/endereço pré-preenchidos.
- Header: ícone de conta (Entrar / Minha conta / Sair).
- **`CustomerAuthProvider`** (separado do `AuthProvider` do dono).

## 2. Painel de métricas de vendas (dono)
- Nova rota **`/painel/visao-geral`** (vira a home do painel): cards (faturamento, nº de
  pedidos pagos, ticket médio, itens vendidos), **gráfico de vendas por dia** (Recharts),
  **top produtos** e resumo por status.
- Cálculos em **`src/lib/storeAnalytics.js`** (funções puras, TDD) a partir dos pedidos.
- Adiciona dependência **recharts**.

## 3. Recomendados (página de produto)
- **"Quem comprou também levou"**: co-compra calculada dos `order_items` (produtos que
  aparecem nos mesmos pedidos). **"Da mesma categoria"** como complemento/fallback.
- Grade de `ProductCard` reaproveitada. Lógica em `lib/recommend.js` (demo) / consulta (real).

## 4. Polimentos
- **Frete por CEP:** `src/lib/shipping.js` (TDD) mapeia faixa de CEP → valor + prazo
  (simulado, realista por região). Campo no carrinho/checkout; entra no total e no pedido
  (`orders.frete`, `orders.cep`).
- **Busca com autocomplete:** dropdown no header com sugestões (foto + preço) enquanto
  digita (debounce ~200ms), levando ao produto.

## Modelo de dados (migration 0004, aplicada no deploy)
- `profiles(id uuid pk → auth.users, role text default 'customer')`.
- `orders`: + `user_id uuid null`, `frete numeric default 0`, `cep text`.
- RLS: `orders` select por dono (role owner) OU `user_id = auth.uid()`; cliente insere o
  próprio pedido. Função `is_owner()` auxiliar.
- Tudo idempotente e retrocompatível (demo não usa nada disso).

## Arquitetura
- Reusa camada `db`, contexts e design Asphalt+Heat existentes.
- Novos: `context/CustomerAuthProvider.jsx`, `lib/shipping.js`, `lib/storeAnalytics.js`,
  `lib/recommend.js`, `pages/store/Account.jsx`, `pages/store/CustomerLogin.jsx`,
  `pages/owner/Overview.jsx`, `components/SearchAutocomplete.jsx`,
  `components/RecommendedProducts.jsx`.
- `db/orders.js`: `listMyOrders(customer)` (demo: filtra por email; real: por user_id).
- `db/demo.js`: sessão de cliente + `user_email` nos pedidos demo.

## Critério de "pronto"
- [ ] Cliente cadastra/loga, compra e vê em "Meus pedidos".
- [ ] Painel mostra métricas e gráfico com dados reais (demo).
- [ ] Página de produto mostra recomendados.
- [ ] Frete por CEP entra no total; busca sugere produtos.
- [ ] Demo 100% funcional; SQL 0004 pronto pro deploy.

## Verificação
Navegador (demo): criar conta cliente → comprar → ver em /conta; abrir /painel/visao-geral;
recomendados na página de produto; calcular frete no checkout; autocomplete na busca.

## Fora de escopo (YAGNI)
- Recuperação de senha / login social.
- Frete via API real dos Correios (simulado por faixa).
- Avaliações com foto / Q&A.
