-- Panel de administración (ADR-0020): funciones. `tienda_app` no tiene permisos sobre las tablas del
-- panel; solo puede ejecutar estas funciones, que validan la sesión dentro de la base.

-- Sesión -------------------------------------------------------------------------------------------
-- Vence a las 12 horas o tras 2 horas sin uso (sección 3.1.6).

create function tienda.admin_current(p_token text)
returns table (user_id uuid, email text, name text, role text)
language sql
volatile
security definer
set search_path = ''
as $$
  with session as (
    update tienda.admin_sessions s
       set last_seen_at = now()
     where s.token_hash = extensions.digest(p_token, 'sha256')
       and s.expires_at > now()
       and s.last_seen_at > now() - interval '2 hours'
    returning s.user_id
  )
  select u.id, u.email, u.name, u.role
  from session join tienda.admin_users u on u.id = session.user_id;
$$;

create function tienda.require_admin(p_token text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  select a.user_id into v_user_id from tienda.admin_current(p_token) a;
  if v_user_id is null then
    raise exception 'Sesión del panel inválida o vencida' using errcode = '42501';
  end if;
  return v_user_id;
end;
$$;

-- Ingreso con límite de intentos (sección 3.1.3): por (correo, origen), a partir del quinto fallo,
-- bloqueo de 1, 2, 4… minutos hasta 1 hora; por origen, 30 minutos tras 20 fallos. El contador vuelve a
-- empezar tras una hora sin fallos. No hay bloqueo solo por correo: permitiría a cualquiera dejar al
-- dueño por fuera a propósito. La respuesta y el tiempo son iguales exista o no el correo.
create function tienda.admin_sign_in(p_email text, p_password text, p_client text)
returns table (outcome text, session_token text, retry_after_seconds integer)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_salt bytea := (select s.value from tienda.secrets s where s.name = 'client_hash_salt');
  v_pair bytea := extensions.digest(
    v_salt || convert_to('pair:' || v_email || ':' || coalesce(p_client, ''), 'UTF8'), 'sha256');
  v_client bytea := extensions.digest(
    v_salt || convert_to('client:' || coalesce(p_client, ''), 'UTF8'), 'sha256');
  v_locked_until timestamptz;
  v_user_id uuid;
  v_hash text;
  v_token text;
begin
  select max(t.locked_until) into v_locked_until
  from tienda.admin_sign_in_throttle t
  where t.key in (v_pair, v_client) and t.locked_until > now();
  if v_locked_until is not null then
    return query select 'throttled'::text, null::text,
      greatest(1, ceil(extract(epoch from v_locked_until - now())))::integer;
    return;
  end if;

  select u.id, u.password_hash into v_user_id, v_hash
  from tienda.admin_users u where u.email = v_email;
  -- Sin cuenta se compara contra un hash de relleno con el mismo costo.
  v_hash := coalesce(v_hash, '$2a$12$.6oNLPtWtD6nWA94gxy.0ePuerli76s9XOcko6DduqRF0VRXb4pdC');

  if extensions.crypt(coalesce(p_password, ''), v_hash) = v_hash and v_user_id is not null then
    delete from tienda.admin_sign_in_throttle t where t.key = v_pair;
    delete from tienda.admin_sessions s
     where s.expires_at <= now() or s.last_seen_at <= now() - interval '2 hours';
    v_token := encode(extensions.gen_random_bytes(32), 'hex');
    insert into tienda.admin_sessions (token_hash, user_id, expires_at)
    values (extensions.digest(v_token, 'sha256'), v_user_id, now() + interval '12 hours');
    update tienda.admin_users u set last_sign_in_at = now() where u.id = v_user_id;
    return query select 'ok'::text, v_token, null::integer;
    return;
  end if;

  delete from tienda.admin_sign_in_throttle t
   where t.last_failure_at < now() - interval '1 day'
     and (t.locked_until is null or t.locked_until < now());

  insert into tienda.admin_sign_in_throttle as t (key, failures, last_failure_at)
  values (v_pair, 1, now()), (v_client, 1, now())
  on conflict (key) do update set
    failures = case when t.last_failure_at < now() - interval '1 hour' then 1 else t.failures + 1 end,
    last_failure_at = now();

  update tienda.admin_sign_in_throttle t
     set locked_until = now() + least(interval '1 minute' * power(2, t.failures - 5), interval '1 hour')
   where t.key = v_pair and t.failures >= 5;
  update tienda.admin_sign_in_throttle t
     set locked_until = now() + interval '30 minutes'
   where t.key = v_client and t.failures >= 20;

  return query select 'invalid'::text, null::text, null::integer;
end;
$$;

create function tienda.admin_sign_out(p_token text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  delete from tienda.admin_sessions s where s.token_hash = extensions.digest(p_token, 'sha256');
$$;

-- Escritura del catálogo -------------------------------------------------------------------------
-- Guarda productos completos (con sus fotos en orden) en una sola llamada: todos o ninguno. Sirve para
-- editar uno o para un descuento por categoría (A13). El dominio ya validó cada producto; las
-- restricciones de las tablas son la segunda barrera.

create function tienda.admin_save_products(p_token text, p_products jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
begin
  perform tienda.require_admin(p_token);
  if jsonb_typeof(p_products) <> 'array' or jsonb_array_length(p_products) not between 1 and 500 then
    raise exception 'Se esperaban entre 1 y 500 productos' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(p_products) loop
    if jsonb_typeof(v_item -> 'images') <> 'array' or jsonb_array_length(v_item -> 'images') = 0 then
      raise exception 'El producto % no tiene fotos', v_item ->> 'id' using errcode = '23514';
    end if;

    insert into tienda.products as p (
      id, reference, slug, name, category_id, price_cop, condition, condition_notes, status,
      description, highlights, specifications, model_key, promo_price_cop, promo_starts_on,
      promo_ends_on, featured_since, featured_until, financing_accepted, financing_note, created_on,
      updated_at
    )
    values (
      v_item ->> 'id',
      v_item ->> 'reference',
      v_item ->> 'slug',
      v_item ->> 'name',
      v_item ->> 'category_id',
      (v_item ->> 'price_cop')::bigint,
      v_item ->> 'condition',
      v_item ->> 'condition_notes',
      v_item ->> 'status',
      v_item ->> 'description',
      v_item -> 'highlights',
      v_item -> 'specifications',
      v_item ->> 'model_key',
      (v_item ->> 'promo_price_cop')::bigint,
      (v_item ->> 'promo_starts_on')::date,
      (v_item ->> 'promo_ends_on')::date,
      (v_item ->> 'featured_since')::date,
      (v_item ->> 'featured_until')::date,
      (v_item ->> 'financing_accepted')::boolean,
      v_item ->> 'financing_note',
      (v_item ->> 'created_on')::date,
      now()
    )
    on conflict (id) do update set
      reference = excluded.reference,
      slug = excluded.slug,
      name = excluded.name,
      category_id = excluded.category_id,
      price_cop = excluded.price_cop,
      condition = excluded.condition,
      condition_notes = excluded.condition_notes,
      status = excluded.status,
      description = excluded.description,
      highlights = excluded.highlights,
      specifications = excluded.specifications,
      model_key = excluded.model_key,
      promo_price_cop = excluded.promo_price_cop,
      promo_starts_on = excluded.promo_starts_on,
      promo_ends_on = excluded.promo_ends_on,
      featured_since = excluded.featured_since,
      featured_until = excluded.featured_until,
      financing_accepted = excluded.financing_accepted,
      financing_note = excluded.financing_note,
      updated_at = now();

    delete from tienda.product_images i where i.product_id = v_item ->> 'id';
    insert into tienda.product_images (product_id, position, src, alt)
    select v_item ->> 'id', (image.ordinality - 1)::smallint, image.value ->> 'src',
      coalesce(image.value ->> 'alt', '')
    from jsonb_array_elements(v_item -> 'images') with ordinality as image;
  end loop;
end;
$$;

-- Guarda una foto y devuelve su id. La misma foto subida dos veces se guarda una sola vez.
create function tienda.admin_save_photo(p_token text, p_content bytea, p_content_type text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_sha256 bytea := extensions.digest(p_content, 'sha256');
  v_id uuid;
begin
  perform tienda.require_admin(p_token);
  insert into tienda.product_photos (content, content_type, sha256)
  values (p_content, p_content_type, v_sha256)
  on conflict (sha256) do nothing
  returning id into v_id;
  if v_id is null then
    select ph.id into v_id from tienda.product_photos ph where ph.sha256 = v_sha256;
  end if;
  return v_id;
end;
$$;

-- Toda función nueva se puede ejecutar por defecto desde `public`: se quita y se da solo a la tienda.
revoke execute on function
  tienda.admin_current(text),
  tienda.require_admin(text),
  tienda.admin_sign_in(text, text, text),
  tienda.admin_sign_out(text),
  tienda.admin_save_products(text, jsonb),
  tienda.admin_save_photo(text, bytea, text)
from public, anon, authenticated;

grant execute on function
  tienda.admin_current(text),
  tienda.admin_sign_in(text, text, text),
  tienda.admin_sign_out(text),
  tienda.admin_save_products(text, jsonb),
  tienda.admin_save_photo(text, bytea, text)
to tienda_app;
