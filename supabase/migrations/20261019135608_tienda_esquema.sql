-- Esquema de la tienda (ADR-0018). Va en un esquema propio y no en `public`, para que la API de datos
-- de Supabase (PostgREST) no lo exponga. Las restricciones `check` repiten las reglas del dominio que
-- tienen sentido en la base; el dominio las sigue validando al leer (createProduct).

create schema tienda;

-- Catálogo ------------------------------------------------------------------------------------------

create table tienda.categories (
  id text primary key check (btrim(id) <> ''),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> ''),
  position integer not null,
  image_src text check (image_src is null or btrim(image_src) <> '')
);

create table tienda.products (
  id text primary key check (btrim(id) <> ''),
  reference text not null unique check (reference ~ '^[A-Z0-9][A-Z0-9-]{1,31}$'),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) between 3 and 120),
  category_id text not null references tienda.categories (id),
  -- Pesos colombianos con IVA, enteros (sección 4.2).
  price_cop bigint not null check (price_cop > 0),
  condition text not null check (condition in ('new', 'like_new', 'used')),
  condition_notes text not null default '',
  status text not null default 'available' check (status in ('available', 'sold_out', 'hidden')),
  description text not null default '',
  highlights jsonb not null default '[]' check (jsonb_typeof(highlights) = 'array'),
  specifications jsonb not null default '[]' check (jsonb_typeof(specifications) = 'array'),
  model_key text,
  promo_price_cop bigint,
  promo_starts_on date,
  promo_ends_on date,
  featured_since date,
  featured_until date,
  financing_accepted boolean not null default false,
  financing_note text not null default '',
  created_on date not null,
  updated_at timestamptz not null default now(),
  -- Una oferta tiene precio y fecha de fin, o no existe (C17, C18).
  constraint products_promotion_complete check (
    (promo_price_cop is null) = (promo_ends_on is null)
    and (promo_price_cop is not null or promo_starts_on is null)
  ),
  -- Menor que el precio normal y con descuento de máximo 90 % (validatePromotion).
  constraint products_promotion_discount check (
    promo_price_cop is null
    or (promo_price_cop > 0 and promo_price_cop < price_cop and promo_price_cop * 100 >= price_cop * 10)
  ),
  constraint products_promotion_period check (
    promo_starts_on is null or promo_starts_on <= promo_ends_on
  ),
  -- El destacado tiene fecha de inicio; la de fin es opcional y no puede ser anterior (C16, A9).
  constraint products_featured_period check (
    (featured_since is not null or featured_until is null)
    and (featured_until is null or featured_since <= featured_until)
  )
);

create index products_category_id_idx on tienda.products (category_id);
create index products_status_idx on tienda.products (status);

-- La primera imagen (position 0) es la principal.
create table tienda.product_images (
  product_id text not null references tienda.products (id) on delete cascade,
  position smallint not null check (position >= 0),
  src text not null check (btrim(src) <> ''),
  alt text not null default '',
  primary key (product_id, position)
);

-- Pedidos -------------------------------------------------------------------------------------------

-- Consecutivo del número de pedido (P-000143): único aunque se pida en paralelo.
create sequence tienda.order_number_seq;

create table tienda.orders (
  number text primary key check (number ~ '^P-[0-9]{6,}$'),
  channel text not null check (channel in ('whatsapp', 'online')),
  status text not null default 'pending' check (status in ('pending', 'attended', 'cancelled')),
  total_cop bigint not null check (total_cop > 0),
  placed_at timestamptz not null
);

create index orders_status_idx on tienda.orders (status);

-- Copia de cada producto al momento de pedir (sección 4.2): sin llave foránea al catálogo, para que el
-- historial no cambie ni se pierda si el producto se edita o se borra.
create table tienda.order_lines (
  order_number text not null references tienda.orders (number) on delete cascade,
  position smallint not null check (position >= 0),
  product_id text not null,
  reference text not null,
  name text not null,
  condition_label text not null,
  quantity integer not null check (quantity between 1 and 99),
  unit_price_cop bigint not null check (unit_price_cop > 0),
  regular_unit_price_cop bigint not null check (regular_unit_price_cop >= unit_price_cop),
  offer_ends_on date,
  financing_accepted boolean not null,
  url text not null,
  primary key (order_number, position)
);

-- Cotizaciones --------------------------------------------------------------------------------------

create table tienda.quote_requests (
  id bigint generated always as identity primary key,
  full_name text not null check (char_length(full_name) between 2 and 80),
  mobile text not null check (mobile ~ '^3[0-9]{9}$'),
  email text not null check (char_length(email) <= 120 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  company text not null default '' check (char_length(company) <= 80),
  product_reference text not null default '' check (char_length(product_reference) <= 30),
  message text not null default '' check (char_length(message) <= 600),
  received_at timestamptz not null,
  -- Prueba de la autorización (Ley 1581 de 2012; Decreto 1377 de 2013, art. 7): qué versión de cada
  -- documento aceptó la persona y cuándo.
  terms_version text not null check (btrim(terms_version) <> ''),
  terms_accepted_at timestamptz not null,
  privacy_version text not null check (btrim(privacy_version) <> ''),
  privacy_accepted_at timestamptz not null
);

-- Seguridad a nivel de fila en todas las tablas: sin una política explícita, nadie distinto del dueño
-- del esquema ve ni escribe nada (las políticas están en la migración de acceso).
alter table tienda.categories enable row level security;
alter table tienda.products enable row level security;
alter table tienda.product_images enable row level security;
alter table tienda.orders enable row level security;
alter table tienda.order_lines enable row level security;
alter table tienda.quote_requests enable row level security;
