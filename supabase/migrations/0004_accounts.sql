-- NovaStore — 0004: Contas de cliente + RLS por papel (aplicar no deploy)

create table if not exists profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  role       text not null default 'customer' check (role in ('customer','owner')),
  nome       text,
  created_at timestamptz not null default now()
);
alter table profiles enable row level security;
drop policy if exists pf_self on profiles;
create policy pf_self on profiles for select using (id = auth.uid());
drop policy if exists pf_self_upd on profiles;
create policy pf_self_upd on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Cria o profile automaticamente quando um usuário se cadastra
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, nome) values (new.id, new.raw_user_meta_data->>'nome')
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Campos novos em orders
alter table orders add column if not exists user_id uuid references auth.users(id);
alter table orders add column if not exists frete   numeric(10,2) not null default 0;
alter table orders add column if not exists cep     text;
create index if not exists orders_user_idx on orders(user_id);

-- Helper: o usuário atual é o dono?
create or replace function is_owner()
returns boolean language sql security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'owner') $$;

-- RLS de orders refinada: dono vê tudo; cliente vê os próprios; qualquer um insere
drop policy if exists or_owner on orders;
drop policy if exists or_insert on orders;
drop policy if exists or_select on orders;
drop policy if exists or_write on orders;
create policy or_select on orders for select using (is_owner() or user_id = auth.uid());
create policy or_write  on orders for update to authenticated using (is_owner()) with check (true);
create policy or_delete on orders for delete to authenticated using (is_owner());
create policy or_insert on orders for insert with check (true);

-- Itens: dono e cliente dono do pedido podem ler
drop policy if exists oi_owner on order_items;
drop policy if exists oi_insert on order_items;
create policy oi_select on order_items for select using (
  is_owner() or exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid())
);
create policy oi_write on order_items for all to authenticated using (is_owner()) with check (true);
create policy oi_insert on order_items for insert with check (true);

-- Redefine create_order para incluir frete, cep e user_id (= usuário logado, se houver)
create or replace function create_order(p jsonb)
returns orders language plpgsql security definer set search_path = public as $$
declare v_order orders; v_item jsonb;
begin
  insert into orders (cliente_nome, email, telefone, endereco, subtotal, desconto, frete, cep, total, cupom, user_id)
  values (
    p->>'cliente_nome', p->>'email', p->>'telefone', p->'endereco',
    (p->>'subtotal')::numeric, coalesce((p->>'desconto')::numeric, 0),
    coalesce((p->>'frete')::numeric, 0), p->>'cep',
    (p->>'total')::numeric, p->>'cupom', auth.uid()
  ) returning * into v_order;
  for v_item in select * from jsonb_array_elements(p->'itens') loop
    insert into order_items (order_id, product_id, produto_nome, qtd, preco_unit, tamanho, cor)
    values (v_order.id, (v_item->>'product_id')::uuid, v_item->>'produto_nome',
            (v_item->>'qtd')::int, (v_item->>'preco_unit')::numeric, v_item->>'tamanho', v_item->>'cor');
  end loop;
  return v_order;
end; $$;
grant execute on function create_order(jsonb) to anon, authenticated;

-- IMPORTANTE: depois de criar o usuário do dono, marque-o como owner:
--   update profiles set role = 'owner' where id = '<uid-do-dono>';
