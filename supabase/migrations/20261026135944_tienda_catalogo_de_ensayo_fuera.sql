-- Catálogo de ensayo fuera: borra los 30 productos de ejemplo que se cargaron con la semilla inicial
-- (ADR-0018), sus 5 categorías y las fotos que dejan de usarse. Se aplica una sola vez. En una base vacía
-- (pruebas, desarrollo nuevo) no hace nada. El catálogo real se carga después con `supabase/seed.sql`.
--
-- Solo toca el catálogo de ensayo: los productos se borran por su id explícito, así que un producto que
-- el dueño haya creado desde el panel no se ve afectado. No toca `quote_requests` ni las tablas `admin_*`.

-- Los 30 productos de ensayo, por id. Sus imágenes y videos caen por la cascada.
delete from tienda.products
where id in (
    'mc-3001f', 'mc-3001', 'mc-2501-cn', 'mf-5501', 'mf-5501-sm',
    'mf-4501', 'mf-4501-cn', 'mf-4501-sm', 'mf-3501-sm', 'me-4001',
    'me-4001-cn', 'me-3301c', 'il-4001', 'il-4001-sm', 'il-6001',
    'ic-2701', 'ic-3501-cn', 'pr-7501', 'pr-7501-cn', 'pr-6501c',
    'pr-9001-sm', 'gf-2401', 'gf-3601', 'gf-2401-cn', 'tn-401',
    'tn-402', 'tn-407', 'pa-301', 'pa-302', 'pa-303'
);

-- Las 5 categorías de ensayo, solo si ya no tienen productos (si el dueño movió alguno ahí, se quedan).
delete from tienda.categories c
where c.id in ('multifuncionales', 'impresoras', 'produccion', 'gran-formato', 'suministros')
  and not exists (select 1 from tienda.products p where p.category_id = c.id);

-- Fotos huérfanas: las subidas desde el panel que ninguna imagen de producto usa (`/fotos/<id>`). También
-- cae una foto recién subida cuyo producto aún no se guardó: conviene aplicar esta migración sin que
-- nadie esté editando en el panel.
delete from tienda.product_photos ph
where not exists (
  select 1 from tienda.product_images i where i.src = '/fotos/' || ph.id::text
);
