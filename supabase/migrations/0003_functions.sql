-- NovaStore — 0003: RPCs (pedido, pagamento, cupom)

-- Cria o pedido (status 'pendente') + itens. payload:
-- { cliente_nome,email,telefone,endereco,subtotal,desconto,total,cupom,
--   itens:[{product_id,produto_nome,qtd,preco_unit,tamanho,cor}] }
create or replace function create_order(p jsonb)
returns orders
language plpgsql security definer set search_path = public
as $$
declare v_order orders; v_item jsonb;
begin
  insert into orders (cliente_nome, email, telefone, endereco, subtotal, desconto, total, cupom)
  values (
    p->>'cliente_nome', p->>'email', p->>'telefone', p->'endereco',
    (p->>'subtotal')::numeric, coalesce((p->>'desconto')::numeric, 0),
    (p->>'total')::numeric, p->>'cupom'
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p->'itens') loop
    insert into order_items (order_id, product_id, produto_nome, qtd, preco_unit, tamanho, cor)
    values (
      v_order.id, (v_item->>'product_id')::uuid, v_item->>'produto_nome',
      (v_item->>'qtd')::int, (v_item->>'preco_unit')::numeric,
      v_item->>'tamanho', v_item->>'cor'
    );
  end loop;

  return v_order;
end;
$$;

-- Marca o pedido como pago e baixa o estoque (idempotente).
create or replace function mark_order_paid(p_order_id uuid, p_session text default null)
returns orders
language plpgsql security definer set search_path = public
as $$
declare v_order orders; v_item order_items;
begin
  select * into v_order from orders where id = p_order_id;
  if v_order.id is null then
    raise exception 'Pedido não encontrado.';
  end if;

  if v_order.status = 'pendente' then
    for v_item in select * from order_items where order_id = p_order_id loop
      update products set estoque = greatest(0, estoque - v_item.qtd) where id = v_item.product_id;
    end loop;
    update orders
      set status = 'pago', stripe_session_id = coalesce(p_session, stripe_session_id)
      where id = p_order_id
      returning * into v_order;
  end if;

  return v_order;
end;
$$;

-- Valida um cupom ativo (case-insensitive). Retorna 0 ou 1 linha.
create or replace function apply_coupon(p_codigo text)
returns setof coupons
language sql security definer set search_path = public
as $$
  select * from coupons where upper(codigo) = upper(trim(p_codigo)) and ativo limit 1;
$$;

grant execute on function create_order(jsonb)               to anon, authenticated;
grant execute on function mark_order_paid(uuid, text)       to anon, authenticated;
grant execute on function apply_coupon(text)                to anon, authenticated;
