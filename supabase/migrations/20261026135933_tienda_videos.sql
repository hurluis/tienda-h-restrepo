-- Videos del producto (hasta 6 por producto): de YouTube, de Vimeo o un archivo .mp4/.webm guardado en
-- el almacenamiento público de Supabase de la tienda. Se leen con `tienda_app` y se escriben, junto con
-- el resto del producto, desde `tienda.admin_save_products` (ADR-0020).

create table tienda.product_videos (
  product_id text not null references tienda.products (id) on delete cascade,
  -- El primer video (position 0) es el primero de la galería, después de las fotos.
  position smallint not null check (position between 0 and 5),
  kind text not null check (kind in ('youtube', 'vimeo', 'file')),
  -- `source` es lo mínimo para reconstruir el video: el id de YouTube, el id de Vimeo o la URL del archivo.
  source text not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  primary key (product_id, position),
  -- Repite `isValidVideoSource` del dominio (src/modules/catalog/domain/product-video.ts) con los prefijos
  -- permitidos. La lista de hosts de archivo vive también en src/shared/config/video-hosts.ts y en la CSP
  -- `media-src` de next.config.ts: si cambia el proyecto de almacenamiento, hay que cambiar los tres.
  --   YouTube: id de 11 caracteres.   Vimeo: id numérico de 6 a 12 dígitos.
  --   Archivo: https bajo el almacenamiento de la tienda, .mp4 o .webm, sin consulta ni fragmento, sin
  --   barras o puntos codificados (%2f, %5c, %2e) ni segmentos `.` o `..` que salgan de la carpeta.
  constraint product_videos_source check (
    (kind = 'youtube' and source ~ '^[A-Za-z0-9_-]{11}$')
    or (kind = 'vimeo' and source ~ '^[0-9]{6,12}$')
    or (
      kind = 'file'
      and char_length(source) <= 2048
      and starts_with(source, 'https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/')
      and source ~* '\.(mp4|webm)$'
      and source !~ '[?#]'
      and source !~* '%(2e|2f|5c)'
      and source !~ '/\.\.?/'
    )
  )
);

alter table tienda.product_videos enable row level security;

revoke all on tienda.product_videos from public, anon, authenticated;

-- Los videos son públicos: la tienda los lee para mostrarlos. Escribirlos es solo de la función de abajo.
grant select on tienda.product_videos to tienda_app;
create policy product_videos_read on tienda.product_videos
  for select to tienda_app using (true);

-- Escritura del catálogo ---------------------------------------------------------------------------
-- La misma función de la migración del panel, con los videos: cada producto trae `videos` (0 a 6, en
-- orden) y se reemplazan por completo, como las fotos. Sin la clave `videos` se entiende "ninguno".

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
