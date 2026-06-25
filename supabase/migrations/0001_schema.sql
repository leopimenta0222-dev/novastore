-- NovaStore — Pisada
-- 0001: Schema (produtos, cupons, pedidos, itens, avaliações)

create extension if not exists pgcrypto;

create table if not exists products (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  descricao   text,
  preco       numeric(10,2) not null check (preco >= 0),
  preco_promo numeric(10,2),
  categoria   text not null default 'Geral',
  estoque     int not null default 0,
  imagens     text[] not null default '{}',
  tamanhos    text[] not null default '{}',
  cores       text[] not null default '{}',
  destaque    boolean not null default false,
  ativo       boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists coupons (
  codigo       text primary key,
  desconto_pct int not null check (desconto_pct between 1 and 90),
  ativo        boolean not null default true
);

create table if not exists orders (
  id                uuid primary key default gen_random_uuid(),
  cliente_nome      text not null,
  email             text not null,
  telefone          text,
  endereco          jsonb,
  subtotal          numeric(10,2) not null,
  desconto          numeric(10,2) not null default 0,
  total             numeric(10,2) not null,
  cupom             text,
  status            text not null default 'pendente'
                      check (status in ('pendente','pago','enviado','cancelado')),
  stripe_session_id text,
  criado_em         timestamptz not null default now()
);

create table if not exists order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references orders(id) on delete cascade,
  product_id   uuid not null references products(id),
  produto_nome text not null,
  qtd          int not null check (qtd > 0),
  preco_unit   numeric(10,2) not null,
  tamanho      text,
  cor          text
);

create table if not exists reviews (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  nome       text not null,
  nota       int not null check (nota between 1 and 5),
  comentario text,
  criado_em  timestamptz not null default now()
);

create index if not exists order_items_order_idx on order_items(order_id);
create index if not exists reviews_product_idx on reviews(product_id);
create index if not exists products_categoria_idx on products(categoria);
create index if not exists orders_criado_idx on orders(criado_em);
