-- =============================================================
-- IRÁ Delivery — schema do Supabase
-- Execute este arquivo primeiro no SQL Editor do seu projeto
-- Supabase, depois rode seed.sql para popular com dados de exemplo.
-- =============================================================

-- Extensão usada para gerar UUIDs (ex.: novos pedidos feitos pelo app)
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------
-- establishments — restaurantes, farmácias, mercados etc.
-- ---------------------------------------------------------------
create table if not exists establishments (
  id            text primary key,
  name          text not null,
  segment       text not null,        -- "Restaurante", "Farmácia", "Mercado"...
  category      text not null,        -- texto exibido no card, ex.: "Brasileira · Lanches"
  logo          text not null,        -- emoji ilustrativo
  banner        text not null,        -- gradiente CSS ilustrativo
  rating        numeric(2,1) not null default 5.0,
  delivery_time text not null,
  delivery_fee  numeric(10,2) not null default 0,
  hours         text not null,
  open          boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- products — itens do catálogo de cada estabelecimento
-- ---------------------------------------------------------------
create table if not exists products (
  id               text primary key,
  establishment_id text not null references establishments(id) on delete cascade,
  category         text not null,     -- categoria do catálogo, ex.: "Lanches", "Medicamentos"
  name             text not null,
  description      text not null default '',
  price            numeric(10,2) not null default 0,
  emoji            text not null default '📦',
  available        boolean not null default true,
  created_at       timestamptz not null default now()
);

create index if not exists products_establishment_id_idx on products(establishment_id);

-- ---------------------------------------------------------------
-- delivery_people — entregadores
-- ---------------------------------------------------------------
create table if not exists delivery_people (
  id               text primary key,
  name             text not null,
  avatar           text not null default '🛵',
  rating           numeric(2,1) not null default 5.0,
  vehicle          text not null default '',
  today_deliveries integer not null default 0,
  today_earnings   numeric(10,2) not null default 0,
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- orders — pedidos feitos pelos clientes
-- ---------------------------------------------------------------
create table if not exists orders (
  id                 text primary key default ('PD-' || substr(gen_random_uuid()::text, 1, 8)),
  establishment_id   text not null references establishments(id) on delete cascade,
  delivery_person_id text references delivery_people(id) on delete set null,
  customer_name      text not null,
  address            text not null,
  items              jsonb not null default '[]'::jsonb, -- [{ "name": "Fogo Burger", "qty": 2 }]
  total              numeric(10,2) not null default 0,
  status             text not null default 'Recebido'
                        check (status in ('Recebido', 'Em preparo', 'Pronto', 'Saiu para entrega', 'Entregue')),
  created_at_label   text not null default to_char(now(), 'HH24:MI'), -- horário exibido na UI
  delivery_fee       numeric(10,2) not null default 0,
  created_at         timestamptz not null default now()
);

create index if not exists orders_establishment_id_idx on orders(establishment_id);
create index if not exists orders_status_idx on orders(status);

-- =============================================================
-- Row Level Security (RLS)
--
-- Este MVP ainda não tem autenticação (ver README), então as
-- políticas abaixo são deliberadamente abertas: qualquer pessoa
-- com a chave "anon" pode ler tudo, criar pedidos e atualizar
-- status/disponibilidade — o necessário para o app funcionar hoje.
--
-- Quando o login real (Supabase Auth) for adicionado, troque as
-- políticas de escrita por regras que checam auth.uid() e o papel
-- do usuário (cliente/estabelecimento/entregador), por exemplo:
--   using (auth.uid() = establishment_owner_id)
-- =============================================================

alter table establishments enable row level security;
alter table products enable row level security;
alter table delivery_people enable row level security;
alter table orders enable row level security;

-- Leitura pública (catálogo é público em qualquer delivery app)
create policy "establishments: leitura pública" on establishments
  for select using (true);

create policy "products: leitura pública" on products
  for select using (true);

create policy "delivery_people: leitura pública" on delivery_people
  for select using (true);

create policy "orders: leitura pública" on orders
  for select using (true);

-- Escrita liberada para a demo (sem autenticação ainda)
create policy "establishments: escrita demo" on establishments
  for all using (true) with check (true);

create policy "products: escrita demo" on products
  for all using (true) with check (true);

create policy "delivery_people: escrita demo" on delivery_people
  for all using (true) with check (true);

create policy "orders: escrita demo" on orders
  for all using (true) with check (true);
