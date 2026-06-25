# NovaStore — Pisada · Design / Spec

> E-commerce completo (loja virtual + painel do dono). Projeto 3 do portfólio freelance
> do Leonardo Pimenta. Data: 2026-06-25.

## 1. Objetivo
Mostrar e-commerce full-stack do zero: catálogo, carrinho, checkout com pagamento (teste),
e painel do dono com gestão de produtos (upload de imagem) e pedidos. Um dos trabalhos mais
pedidos e bem pagos no freelance.

## 2. Negócio fictício
**Pisada** — loja de tênis & streetwear.

## 3. Identidade visual ("Asphalt + Heat")
- **Base:** carvão `#15110f`; superfícies `#1f1a17`/`#2a221d`; bordas `#2f2620`.
- **Texto:** `#f0ebe6` (principal), `#9a8a7d` (secundário).
- **Acento:** laranja-fogo `#ff5a1f` (CTAs, preços, destaques).
- **Tipografia:** títulos **Archivo** (bold/condensado); corpo **Hanken Grotesk**.
- **Tom:** urbano, robusto, fotos de produto em destaque. Mobile-first.

## 4. Stack
- React 19 + Vite + Tailwind v4, React Router, TanStack Query.
- Supabase (Postgres + Auth + RLS + **Storage** para imagens).
- **Stripe** Checkout (modo teste) via **funções serverless** (`/api/*` na Vercel),
  com **fallback simulado** quando não há chave (demo sempre-no-ar).
- Carrinho e favoritos em localStorage. Camada `src/lib/db/*` com modo demo.
- Datas: date-fns (pt-BR). Deploy: Vercel. Repo: GitHub.

## 5. Rotas / telas
### Loja (público)
- `/` — home: hero, categorias, produtos em destaque.
- `/produtos` — catálogo: filtro por categoria + busca + ordenação.
- `/produto/:id` — galeria de fotos, descrição, preço, **variações (tamanho/cor)**,
  avaliações, adicionar ao carrinho.
- `/favoritos` — wishlist.
- `/carrinho` — itens, quantidade, **cupom**, subtotal/desconto/total.
- `/checkout` — dados do cliente + endereço + resumo → pagamento.
- `/pedido-confirmado` — sucesso (lê `session_id` no fluxo Stripe).

### Painel (login)
- `/painel/login`
- `/painel` — pedidos: lista com cliente, total, itens e **status editável**.
- `/painel/produtos` — CRUD com **upload de imagem**, variações, destaque, estoque.

## 6. Modelo de dados (Supabase)
- **products**: `id`, `nome`, `descricao`, `preco`, `preco_promo` (opc), `categoria`,
  `estoque`, `imagens` (text[]), `tamanhos` (text[]), `cores` (text[]), `destaque` bool,
  `ativo` bool, `created_at`.
- **orders**: `id`, `cliente_nome`, `email`, `telefone`, `endereco` (jsonb),
  `subtotal`, `desconto`, `total`, `cupom`, `status` (`pendente`/`pago`/`enviado`/`cancelado`),
  `stripe_session_id` (opc), `criado_em`.
- **order_items**: `id`, `order_id` (fk cascade), `product_id`, `produto_nome`, `qtd`,
  `preco_unit`, `tamanho`, `cor`.
- **coupons**: `codigo`, `desconto_pct`, `ativo`.
- **reviews**: `id`, `product_id` (fk), `nome`, `nota` (1–5), `comentario`, `criado_em`.
- **RLS:** público lê products/coupons/reviews e insere orders/order_items/reviews;
  `authenticated` (dono) acesso total. Storage bucket público `produtos` para imagens.

## 7. Carrinho & checkout
- `CartContext` (localStorage): adicionar (com tamanho/cor), remover, mudar quantidade;
  badge no header; subtotal ao vivo.
- Checkout: form validado (nome, email, telefone, CEP/endereço) + resumo + cupom aplicado.
  Cria a `order` (status `pendente`) e segue para o pagamento.

## 8. Pagamento (Stripe teste + fallback)
**Stripe configurado** (`STRIPE_SECRET_KEY` no servidor + `VITE_PAYMENTS=stripe`):
1. Checkout cria a order `pendente`.
2. `POST /api/create-checkout-session` (serverless) cria a sessão Stripe com os itens,
   `metadata.order_id`, `success_url=/pedido-confirmado?session_id={CHECKOUT_SESSION_ID}`,
   `cancel_url=/carrinho`. Retorna `url`. Cliente é redirecionado.
3. Pagamento com cartão de teste `4242 4242 4242 4242`.
4. Sucesso → `GET /api/confirm-order?session_id=…` confere `payment_status=paid`,
   marca a order como `pago` e baixa o estoque.

**Sem Stripe (demo/simulado):** tela de pagamento de teste (form de cartão, validação de
formato, "processando", confirma) → order `pago` (localStorage no demo). Demo sempre-no-ar.

**Dev local:** as funções `/api/*` são servidas por um middleware do Vite, então o fluxo
Stripe é testável com `npm run dev` (quando há `STRIPE_SECRET_KEY` no `.env`).

## 9. Painel do dono
- **Produtos:** CRUD; **upload de imagem** (Supabase Storage em modo real; colar URL no
  demo); variações (tamanhos/cores), destaque, estoque, promoção.
- **Pedidos:** lista com detalhes; **status editável** (pendente → pago → enviado).

## 10. Extras (todos no escopo)
- **Cupom:** código no carrinho (ex.: `PISADA10` = 10% off), validado em `coupons`.
- **Favoritos (wishlist):** coração nos cards + página `/favoritos` (localStorage).
- **Avaliações:** estrelas + comentários na página do produto; média no card.

## 11. Seed realista
- 12–15 tênis com fotos (Unsplash), categorias (Corrida, Casual, Basquete, Skate),
  tamanhos (37–44), cores, preços (alguns com `preco_promo`), alguns em **destaque**.
- 1–2 cupons (`PISADA10`, `FRETEGRATIS` opcional), e algumas avaliações.

## 12. Critério de "pronto" (do brief)
- [ ] Cliente navega, adiciona ao carrinho e finaliza compra (pagamento teste ok).
- [ ] Dono cadastra produto com foto e ele aparece na loja.
- [ ] Pedido feito aparece no painel do dono.
- [ ] Responsivo no celular.
- [ ] Deploy na Vercel + repo no GitHub com README.
- [ ] Seed com catálogo realista (10–15 produtos com fotos).
- [ ] Cupom, favoritos e avaliações funcionando.

## 13. Verificação
Navegador (Playwright/Chrome): navegar catálogo, abrir produto, escolher variação, adicionar
ao carrinho, aplicar cupom, finalizar (simulado), ver pedido confirmado; no painel, cadastrar
produto e ver na loja, e ver o pedido com status. Stripe real testado localmente se houver
chave de teste.

## 14. Deploy / handoff
GitHub + Vercel. Demo (simulado) já no ar sem configurar nada. Para Stripe real: conta
grátis no Stripe → `STRIPE_SECRET_KEY` (teste) na Vercel + `VITE_PAYMENTS=stripe`; para
persistir pedidos/imagens, configurar Supabase + bucket `produtos`. Instruções no README.

## 15. Fora de escopo (YAGNI)
- Estoque por variação (estoque é único por produto).
- Login de cliente / histórico de pedidos do cliente (checkout é convidado).
- Frete calculado por API (campo fixo/simples).
- Webhooks do Stripe (confirmação via success_url + confirm-order é suficiente para o portfólio).
