-- NovaStore — seed Pisada
truncate reviews, order_items, orders, products restart identity cascade;
delete from coupons;

insert into coupons (codigo, desconto_pct, ativo) values ('PISADA10', 10, true);

-- Catálogo (imagens do Unsplash)
insert into products (nome, descricao, preco, preco_promo, categoria, estoque, imagens, tamanhos, cores, destaque) values
  ('Velocità Pro', 'Tênis de corrida com amortecimento responsivo e cabedal em mesh respirável.', 599.00, 499.00, 'Corrida', 24,
   array['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80&auto=format&fit=crop','https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=80&auto=format&fit=crop'],
   array['38','39','40','41','42','43'], array['Vermelho','Preto'], true),
  ('Aero Run', 'Leve e ventilado, feito pra quilometragem diária sem peso nos pés.', 459.00, null, 'Corrida', 30,
   array['https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80&auto=format&fit=crop'],
   array['38','39','40','41','42','43','44'], array['Branco','Laranja'], false),
  ('Street King High', 'Cano alto com travamento no tornozelo. Presença na quadra e na rua.', 829.00, null, 'Basquete', 16,
   array['https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&q=80&auto=format&fit=crop'],
   array['39','40','41','42','43','44'], array['Preto'], true),
  ('Court Classic', 'O clássico de quadra reinventado em couro premium.', 699.00, null, 'Basquete', 20,
   array['https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80&auto=format&fit=crop'],
   array['39','40','41','42','43'], array['Branco','Vermelho'], false),
  ('Daily Canvas', 'Lona casual pro dia a dia. Combina com tudo, custa pouco.', 299.00, 249.00, 'Casual', 40,
   array['https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80&auto=format&fit=crop'],
   array['37','38','39','40','41','42'], array['Branco','Preto','Bege'], false),
  ('Urban Suede', 'Camurça macia e solado robusto. Streetwear com pegada premium.', 559.00, null, 'Casual', 22,
   array['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80&auto=format&fit=crop'],
   array['38','39','40','41','42','43'], array['Marrom','Cinza'], false),
  ('Skate Deck Pro', 'Sola vulcanizada e reforço nas áreas de atrito. Feito pro grind.', 459.00, null, 'Skate', 26,
   array['https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80&auto=format&fit=crop'],
   array['38','39','40','41','42','43'], array['Preto','Branco'], false),
  ('Grind Low', 'Perfil baixo, máxima sensibilidade no shape. Resistente a quedas.', 419.00, null, 'Skate', 18,
   array['https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&q=80&auto=format&fit=crop'],
   array['38','39','40','41','42'], array['Laranja','Preto'], false),
  ('Cloud Walker', 'Espuma de alta retorno que parece andar nas nuvens.', 749.00, null, 'Corrida', 21,
   array['https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&q=80&auto=format&fit=crop'],
   array['39','40','41','42','43','44'], array['Azul','Branco'], true),
  ('Retro 84', 'Inspiração oitentista, paleta vintage. Ícone que voltou.', 649.00, 549.00, 'Casual', 19,
   array['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80&auto=format&fit=crop'],
   array['38','39','40','41','42','43'], array['Branco','Vermelho','Azul'], false),
  ('Slam Dunk Mid', 'Médio cano com amortecimento de impacto pra saltos.', 779.00, null, 'Basquete', 14,
   array['https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80&auto=format&fit=crop'],
   array['40','41','42','43','44'], array['Branco','Verde'], false),
  ('Concrete Skate', 'Durabilidade pra encarar o concreto todo dia.', 389.00, null, 'Skate', 28,
   array['https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&q=80&auto=format&fit=crop'],
   array['38','39','40','41','42','43'], array['Cinza','Preto'], false),
  ('Marathon Elite', 'Placa de carbono e leveza extrema. Pra quebrar recordes.', 899.00, null, 'Corrida', 12,
   array['https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800&q=80&auto=format&fit=crop'],
   array['39','40','41','42','43'], array['Amarelo','Preto'], true),
  ('Minimal White', 'Tênis branco minimalista, costura limpa. Versátil e elegante.', 529.00, null, 'Casual', 33,
   array['https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=800&q=80&auto=format&fit=crop'],
   array['37','38','39','40','41','42','43'], array['Branco'], false);

-- Avaliações
insert into reviews (product_id, nome, nota, comentario)
select p.id, v.nome, v.nota, v.comentario
from (values
  ('Velocità Pro','Rafael M.',5,'Absurdo de confortável, corri 10k sem sentir.'),
  ('Velocità Pro','Bia S.',4,'Lindo e leve. Veio meio justo, peça meio número acima.'),
  ('Street King High','Jonas P.',5,'Firmeza no tornozelo perfeita pro basquete.'),
  ('Daily Canvas','Carla T.',5,'Custo-benefício imbatível, uso todo dia.'),
  ('Cloud Walker','Diego L.',4,'Macio demais, parece travesseiro no pé.'),
  ('Retro 84','Marina G.',5,'Estiloso e cheio de personalidade, recebi vários elogios.'),
  ('Marathon Elite','Henrique V.',5,'Rápido de verdade, vale cada centavo.'),
  ('Urban Suede','Tiago R.',4,'Camurça top, só cuidar pra não sujar.')
) as v(prod, nome, nota, comentario)
join products p on p.nome = v.prod;
