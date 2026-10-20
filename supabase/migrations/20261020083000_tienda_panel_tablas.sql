-- Panel de administración (ADR-0020): tablas. Las funciones van en la migración siguiente.
--
-- La tienda sigue conectándose solo como `tienda_app` (ADR-0018). Ese rol no recibe permisos sobre las
-- tablas del panel: entra, valida la sesión y escribe únicamente a través de las funciones de abajo
-- (`security definer`), que comprueban la sesión dentro de la base. Con la credencial de `tienda_app`
-- sola no se puede modificar el catálogo: hace falta además una sesión vigente de un administrador.

-- pgcrypto: bcrypt (sección 3.1.2), tokens aleatorios y sha256. Ya existe en Supabase; en la base de
-- pruebas lo crea su dueño (pgcrypto es una extensión de confianza).
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- Administradores ----------------------------------------------------------------------------------

-- Dos usuarios separados (sección 3.1.8): quitar un acceso es borrar su fila, sin tocar el otro.
-- Las cuentas se crean fuera de las migraciones con el hash calculado en el equipo del desarrollador.
create table tienda.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email)) and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  name text not null check (btrim(name) <> ''),
  role text not null check (role in ('owner', 'developer')),
  -- bcrypt (sección 3.1.2). Nunca la contraseña en claro.
  password_hash text not null check (password_hash ~ '^\$2[abxy]\$[0-9]{2}\$'),
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz
);

-- Solo el hash sha256 del token: quien lea la tabla no puede usar las sesiones.
create table tienda.admin_sessions (
  token_hash bytea primary key,
  user_id uuid not null references tienda.admin_users (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index admin_sessions_user_id_idx on tienda.admin_sessions (user_id);

-- Intentos fallidos por (correo, origen) y por origen (sección 3.1.3). Las llaves son hashes con sal:
-- no se guarda ni la IP ni el correo intentado (Ley 1581).
create table tienda.admin_sign_in_throttle (
  key bytea primary key,
  failures integer not null check (failures > 0),
  last_failure_at timestamptz not null,
  locked_until timestamptz
);

-- Sal de los hashes de origen. Se genera en la base y nunca sale de ella.
create table tienda.secrets (
  name text primary key,
  value bytea not null
);

insert into tienda.secrets (name, value) values ('client_hash_salt', extensions.gen_random_bytes(32));

-- Fotos --------------------------------------------------------------------------------------------
-- Las fotos que sube el panel, ya reducidas en el navegador (1200 px, fondo blanco, WebP). La tienda las
-- sirve desde su propio dominio con caché inmutable: sin servicio ni secreto adicional (ADR-0020).
create table tienda.product_photos (
  id uuid primary key default gen_random_uuid(),
  content bytea not null check (octet_length(content) between 1 and 1572864),
  content_type text not null check (content_type in ('image/webp', 'image/jpeg', 'image/png')),
  sha256 bytea not null unique,
  created_at timestamptz not null default now()
);

alter table tienda.admin_users enable row level security;
alter table tienda.admin_sessions enable row level security;
alter table tienda.admin_sign_in_throttle enable row level security;
alter table tienda.secrets enable row level security;
alter table tienda.product_photos enable row level security;

revoke all on tienda.admin_users, tienda.admin_sessions, tienda.admin_sign_in_throttle,
  tienda.secrets, tienda.product_photos from public, anon, authenticated;

-- Las fotos son públicas: la tienda las lee para servirlas.
grant select on tienda.product_photos to tienda_app;
create policy product_photos_read on tienda.product_photos
  for select to tienda_app using (true);
