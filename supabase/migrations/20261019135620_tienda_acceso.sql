-- Acceso de la aplicación (ADR-0018). La tienda se conecta con `tienda_app`, un rol de mínimo
-- privilegio: lee el catálogo, registra pedidos y cotizaciones, y nada más (sin DDL, sin modificar
-- ni borrar). La contraseña se asigna fuera de las migraciones y nunca se guarda en el repositorio.

do $$
begin
  if not exists (select from pg_roles where rolname = 'tienda_app') then
    create role tienda_app login noinherit;
  end if;
end
$$;

-- Ni la API de datos de Supabase (anon, authenticated) ni otros roles ven el esquema.
revoke all on schema tienda from public, anon, authenticated;
revoke all on all tables in schema tienda from public, anon, authenticated;
revoke all on all sequences in schema tienda from public, anon, authenticated;

grant usage on schema tienda to tienda_app;
grant select on tienda.categories, tienda.products, tienda.product_images to tienda_app;
grant insert on tienda.orders, tienda.order_lines, tienda.quote_requests to tienda_app;
-- `usage` permite nextval (número de pedido) sin poder reiniciar la secuencia.
grant usage on sequence tienda.order_number_seq to tienda_app;

create policy categories_read on tienda.categories
  for select to tienda_app using (true);

-- Incluye los ocultos: qué ve el público lo decide el caso de uso (ProductRepository).
create policy products_read on tienda.products
  for select to tienda_app using (true);

create policy product_images_read on tienda.product_images
  for select to tienda_app using (true);

-- La tienda solo registra pedidos nuevos por WhatsApp; cambiar el estado será del panel (fase 3).
create policy orders_place on tienda.orders
  for insert to tienda_app with check (status = 'pending' and channel = 'whatsapp');

create policy order_lines_place on tienda.order_lines
  for insert to tienda_app with check (true);

create policy quote_requests_receive on tienda.quote_requests
  for insert to tienda_app with check (true);
