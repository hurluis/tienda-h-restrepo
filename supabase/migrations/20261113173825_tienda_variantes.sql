-- Variantes administradas desde el panel (ADR-0024). Esta migración se aplica entera y en orden.
-- Se conserva model_key como dato histórico, sin lecturas ni escrituras desde la aplicación.

create function tienda.valid_variant_dimensions(p_dimensions jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if p_dimensions is null or jsonb_typeof(p_dimensions) <> 'array' then return false; end if;
  if jsonb_array_length(p_dimensions) not between 1 and 3 then return false; end if;
  return not exists (
    select from jsonb_array_elements(p_dimensions) d(value)
    where jsonb_typeof(d.value) <> 'string' or char_length(btrim(d.value #>> '{}')) not between 1 and 40
      or d.value #>> '{}' <> btrim(d.value #>> '{}')
  ) and (select count(*) = count(distinct value) from jsonb_array_elements(p_dimensions));
end;
$$;

create table tienda.variant_groups (
  id text primary key check (btrim(id) <> ''),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  dimensions jsonb not null check (tienda.valid_variant_dimensions(dimensions)),
  created_on date not null
);
alter table tienda.variant_groups enable row level security;
revoke all on tienda.variant_groups from public, anon, authenticated;
grant select on tienda.variant_groups to tienda_app;
create policy variant_groups_read on tienda.variant_groups for select to tienda_app using (true);

alter table tienda.products
  add column variant_group_id text references tienda.variant_groups(id) on delete set null,
  add column variant_options jsonb,
  add column variant_position integer,
  add constraint products_variant_complete check (
    (variant_group_id is null and variant_options is null and variant_position is null)
    or (variant_group_id is not null and variant_options is not null and variant_position is not null
      and variant_position >= 0 and jsonb_typeof(variant_options) = 'object')
  ),
  add constraint products_variant_options_unique unique (variant_group_id, variant_options)
    deferrable initially deferred,
  add constraint products_variant_position_unique unique (variant_group_id, variant_position)
    deferrable initially deferred;
create index products_variant_group on tienda.products(variant_group_id, variant_position);

create function tienda.check_product_variant()
returns trigger language plpgsql set search_path = '' as $$
declare
  v_dimensions jsonb;
begin
  -- La FK limpia el grupo al borrarlo; este disparador limpia también sus valores y posición.
  if new.variant_group_id is null then
    if tg_op = 'UPDATE' and old.variant_group_id is not null then
      new.variant_options := null;
      new.variant_position := null;
    end if;
    return new;
  end if;
  select dimensions into v_dimensions from tienda.variant_groups where id = new.variant_group_id;
  if v_dimensions is null then
    raise exception 'El grupo de variantes no existe' using errcode = '23503';
  end if;
  if new.variant_options is null or jsonb_typeof(new.variant_options) <> 'object' then
    raise exception 'Las opciones de variante deben ser un objeto' using errcode = '23514';
  end if;
  if (select count(*) from jsonb_object_keys(new.variant_options)) <> jsonb_array_length(v_dimensions)
    or exists (select from jsonb_array_elements_text(v_dimensions) d(value)
      where not (new.variant_options ? d.value))
    or exists (select from jsonb_each(new.variant_options) o(key, value)
      where jsonb_typeof(o.value) <> 'string'
        or char_length(btrim(o.value #>> '{}')) not between 1 and 40
        or o.value #>> '{}' <> btrim(o.value #>> '{}')) then
    raise exception 'Las opciones no coinciden con las dimensiones del grupo' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger products_variant_check before insert or update of variant_group_id, variant_options, variant_position
  on tienda.products for each row execute function tienda.check_product_variant();

create function tienda.check_variant_group_dimensions()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.dimensions is distinct from old.dimensions and exists (
    select from tienda.products p where p.variant_group_id = new.id
  ) then
    raise exception 'Cambie las dimensiones junto con los valores de todas las variantes'
      using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger variant_groups_dimensions_check before update of dimensions on tienda.variant_groups
  for each row execute function tienda.check_variant_group_dimensions();

-- No inventar opciones cuando un modelo antiguo repite condición: abortar antes de convertir nada.
do $$
begin
  if exists (
    select model_key, condition from tienda.products where model_key is not null
    group by model_key, condition having count(*) > 1
  ) then
    raise exception 'Hay model_key con condición repetida. Revise esas claves antes de aplicar variantes.'
      using errcode = '23514';
  end if;
end;
$$;
insert into tienda.variant_groups (id, name, dimensions, created_on)
select 'legacy-' || md5(model_key),
  left(coalesce(nullif(btrim(model_key), ''), 'Grupo de variantes'), 120),
  '["Condición"]'::jsonb, min(created_on)
from tienda.products where model_key is not null group by model_key having count(*) > 1;
with legacy as (
  select p.id, g.id as group_id,
    (row_number() over (partition by g.id order by
      case p.condition when 'new' then 0 when 'like_new' then 1 else 2 end, p.id) - 1)::integer as position
  from tienda.products p join tienda.variant_groups g on g.id = 'legacy-' || md5(p.model_key)
)
update tienda.products p set variant_group_id = l.group_id, variant_position = l.position,
  variant_options = jsonb_build_object('Condición', case p.condition
    when 'new' then 'Nuevo' when 'like_new' then 'Reacondicionada' else 'Importada de segunda' end)
from legacy l where p.id = l.id;

create or replace function tienda.admin_save_products(p_token text, p_products jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_videos jsonb;
begin
  perform tienda.require_admin(p_token);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('tienda.variant_groups', 0));
  if jsonb_typeof(p_products) <> 'array' or jsonb_array_length(p_products) not between 1 and 500 then
    raise exception 'Se esperaban entre 1 y 500 productos' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(p_products) loop
    if jsonb_typeof(v_item -> 'images') <> 'array' or jsonb_array_length(v_item -> 'images') = 0 then
      raise exception 'El producto % no tiene fotos', v_item ->> 'id' using errcode = '23514';
    end if;

    v_videos := coalesce(v_item -> 'videos', '[]'::jsonb);
    if jsonb_typeof(v_videos) <> 'array' or jsonb_array_length(v_videos) > 6 then
      raise exception 'El producto % debe tener entre 0 y 6 videos', v_item ->> 'id'
        using errcode = '22023';
    end if;

    insert into tienda.products as p (
      id, reference, slug, name, category_id, price_cop, condition, condition_notes, status,
      description, highlights, specifications, variant_group_id, variant_options, variant_position, promo_price_cop, promo_starts_on,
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
      v_item ->> 'variant_group_id',
      nullif(v_item -> 'variant_options', 'null'::jsonb),
      (v_item ->> 'variant_position')::integer,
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
      variant_group_id = excluded.variant_group_id,
      variant_options = excluded.variant_options,
      variant_position = excluded.variant_position,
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

    delete from tienda.product_videos v where v.product_id = v_item ->> 'id';
    insert into tienda.product_videos (product_id, position, kind, source, title)
    select v_item ->> 'id', (video.ordinality - 1)::smallint, video.value ->> 'kind',
      video.value ->> 'source', video.value ->> 'title'
    from jsonb_array_elements(v_videos) with ordinality as video;
  end loop;
end;
$$;

-- Una función nueva se puede ejecutar por defecto desde `public`: se quita y se da solo a la tienda.
revoke execute on function tienda.admin_save_products(text, jsonb) from public, anon, authenticated;
grant execute on function tienda.admin_save_products(text, jsonb) to tienda_app;

-- Reemplaza el grupo y su membresía en la misma sentencia: también permite cambiar dimensiones.
create function tienda.admin_save_variant_group(p_token text, p_group jsonb, p_products jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id text := p_group ->> 'id';
begin
  perform tienda.require_admin(p_token);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('tienda.variant_groups', 0));
  if p_group is null or jsonb_typeof(p_group) <> 'object' or v_id is null
    or p_products is null or jsonb_typeof(p_products) <> 'array'
    or jsonb_array_length(p_products) > 500 then
    raise exception 'Grupo de variantes inválido' using errcode = '22023';
  end if;
  if exists (select from jsonb_array_elements(p_products) p(value)
    where p.value ->> 'variant_group_id' is distinct from v_id)
    or (select count(*) <> count(distinct value ->> 'id') from jsonb_array_elements(p_products)) then
    raise exception 'La lista debe contener solo variantes únicas de este grupo' using errcode = '23514';
  end if;
  if exists (select from tienda.products p join jsonb_array_elements(p_products) item(value)
      on p.id = item.value ->> 'id'
    where p.variant_group_id is not null and p.variant_group_id <> v_id) then
    raise exception 'Un producto ya pertenece a otro grupo' using errcode = '23514', constraint = 'products_variant_single_group';
  end if;
  update tienda.products set variant_group_id = null, variant_options = null, variant_position = null
    where variant_group_id = v_id;
  insert into tienda.variant_groups(id, name, dimensions, created_on)
    values(v_id, p_group ->> 'name', p_group -> 'dimensions', (p_group ->> 'created_on')::date)
    on conflict(id) do update set name = excluded.name, dimensions = excluded.dimensions;
  if jsonb_array_length(p_products) > 0 then
    perform tienda.admin_save_products(p_token, p_products);
  end if;
end;
$$;

create function tienda.admin_delete_variant_group(p_token text, p_id text)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  perform tienda.require_admin(p_token);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('tienda.variant_groups', 0));
  delete from tienda.variant_groups where id = p_id;
end;
$$;

revoke execute on function tienda.valid_variant_dimensions(jsonb), tienda.check_product_variant(),
  tienda.check_variant_group_dimensions() from public, anon, authenticated;
revoke execute on function tienda.admin_save_variant_group(text, jsonb, jsonb),
  tienda.admin_delete_variant_group(text, text) from public, anon, authenticated;
grant execute on function tienda.admin_save_variant_group(text, jsonb, jsonb),
  tienda.admin_delete_variant_group(text, text) to tienda_app;
