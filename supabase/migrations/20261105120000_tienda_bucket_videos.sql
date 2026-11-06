-- Bucket público `videos` de Supabase Storage para los videos que el panel sube como archivo (ADR-0023).
--
-- La corre el dueño del proyecto en el SQL Editor de Supabase, como la de limpieza del catálogo de ensayo:
-- el conector no escribe en el esquema `storage`. Es idempotente: si el bucket ya existe (por ejemplo, creado
-- a mano desde el panel), actualiza sus límites en lugar de dejarlos como estaban.
--
-- Los límites son los de `src/shared/config/video-upload.ts` y los repite aquí: si cambian allá, se hace una
-- migración nueva (la prueba `video-upload.test.ts` avisa si se separan).
--   file_size_limit    50 MB (52428800 bytes), el límite global de archivo del plan gratuito de Supabase.
--                      El del bucket no puede pasar del global del proyecto (Storage > Settings): hay que
--                      confirmar allí que el global sea de 50 MB o más.
--   allowed_mime_types solo MP4 y WebM, las extensiones que acepta `tienda.product_videos_source`. El .mov
--                      del iPhone (video/quicktime) no se admite.
--
-- Sin políticas sobre `storage.objects`, a propósito:
--   * Las subidas van por una URL firmada que crea el servidor con la clave de servicio (que no pasa por
--     RLS), así que `anon` y `authenticated` no necesitan, y no reciben, permiso de escritura: nadie puede
--     subir, reemplazar ni borrar archivos sin una URL firmada.
--   * Un bucket público sirve sus archivos por su URL pública sin ninguna política. Sin una política de
--     `select` sobre `storage.objects`, nadie puede listar el contenido del bucket por la API.
--   * La tienda (`tienda_app`) no toca Storage: lee los videos por esa URL pública.

-- Solo si existe el esquema de Storage: en una base sin Supabase (pruebas, PostgreSQL local) no hace nada.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('videos', 'videos', true, 52428800, array['video/mp4', 'video/webm'])
    on conflict (id) do update
    set public = excluded.public,
        file_size_limit = excluded.file_size_limit,
        allowed_mime_types = excluded.allowed_mime_types;
  end if;
end
$$;
