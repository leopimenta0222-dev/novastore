-- NovaStore — 0002: Row Level Security
-- Loja pública lê produtos/cupons/avaliações, insere pedidos e avaliações.
-- O dono (authenticated) tem acesso total.

alter table products    enable row level security;
alter table coupons     enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;
alter table reviews     enable row level security;

-- Leitura pública
drop policy if exists pr_read on products;
create policy pr_read on products for select using (true);
drop policy if exists co_read on coupons;
create policy co_read on coupons for select using (true);
drop policy if exists rv_read on reviews;
create policy rv_read on reviews for select using (true);

-- Inserções públicas (loja)
drop policy if exists rv_insert on reviews;
create policy rv_insert on reviews for insert with check (true);
drop policy if exists or_insert on orders;
create policy or_insert on orders for insert with check (true);
drop policy if exists oi_insert on order_items;
create policy oi_insert on order_items for insert with check (true);

-- Dono (autenticado): acesso total
drop policy if exists pr_owner on products;
create policy pr_owner on products for all to authenticated using (true) with check (true);
drop policy if exists co_owner on coupons;
create policy co_owner on coupons for all to authenticated using (true) with check (true);
drop policy if exists or_owner on orders;
create policy or_owner on orders for all to authenticated using (true) with check (true);
drop policy if exists oi_owner on order_items;
create policy oi_owner on order_items for all to authenticated using (true) with check (true);
drop policy if exists rv_owner on reviews;
create policy rv_owner on reviews for all to authenticated using (true) with check (true);

-- Storage: crie no painel um bucket PÚBLICO chamado "produtos" (Storage -> New bucket).
-- Para permitir upload pelo dono autenticado, as policies padrão de Storage do Supabase
-- já cobrem; leitura pública vem do bucket público.
