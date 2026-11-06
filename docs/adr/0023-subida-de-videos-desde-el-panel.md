# ADR-0023: Subida de videos como archivo desde el panel, con URLs firmadas de Supabase Storage

## Estado

Aceptada. Reemplaza en parte tres decisiones del [ADR-0021](0021-videos-categorias-y-condiciones.md) y una frase del Estado del [ADR-0020](0020-panel-de-administracion.md) (ver "Lo que reemplaza"). Amplía la CSP del panel ([ADR-0020](0020-panel-de-administracion.md), punto 11); la CSP de la tienda ([ADR-0013](0013-proteccion-de-la-superficie-publica.md)) no cambia.

## Fecha

2026-11-06

## Contexto

- El cliente pidió (corrección 2): "Agregar la opción de subir un video como archivo, y no solo pegar un enlace externo (YouTube, Vimeo, etc.)". Debe permitir elegir el video desde el celular (galería o cámara) o desde un archivo en el computador; mostrar una barra de progreso y un mensaje de confirmación o de error al terminar; validar tipo y tamaño antes de subir con un mensaje claro; y funcionar bien en celular.
- Hoy un video "archivo" exige que el dueño lo suba a mano a un bucket público desde el panel de Supabase y pegue su URL en el editor ([ADR-0021](0021-videos-categorias-y-condiciones.md), decisión 3). Es lo que hay que automatizar.
- Las fotos del panel se guardan en PostgreSQL ([ADR-0020](0020-panel-de-administracion.md), puntos 12 y 13) porque pesan menos de 1,5 MB. Con los videos no se puede: Vercel limita el cuerpo de una petición a unos 4,5 MB, así que el archivo no puede pasar por una Server Action ni por una ruta de Next.js (que además tiene su propio tope, `serverActions.bodySizeLimit: "2mb"`).
- Escribir en Supabase Storage exige una credencial que se salta RLS: la clave de servicio.

## Decisión

1. **El navegador sube el archivo directo a Supabase Storage con una URL firmada que crea el servidor.**
   1. El navegador valida el tipo y el tamaño y llama a la Server Action `requestVideoUploadAction({ fileName, mimeType, sizeBytes })`.
   2. La acción empieza con `requireAdminForAction()` (el mismo guardia de las demás acciones del panel, ADR-0020), valida la forma con zod y llama al caso de uso `requestVideoUpload`, que **vuelve a validar tipo y tamaño** con las mismas reglas del dominio, **genera él mismo el nombre del objeto** (`<uuid>.mp4` o `<uuid>.webm`) y pide la firma por el puerto `VideoUploadSigner`.
   3. El adaptador llama `POST {origen}/storage/v1/object/upload/sign/videos/<uuid>.mp4` con la clave de servicio y recibe un token. Arma la URL de subida con su propio origen y su propia ruta (de la respuesta solo toma el token) y devuelve `{ uploadUrl, publicUrl }`.
   4. El navegador hace `PUT` del archivo a `uploadUrl` con `XMLHttpRequest` (`fetch` no informa el avance de una subida), con barra de progreso y botón "Cancelar". El cuerpo es el formulario multipart que arma supabase-js para un archivo: el campo `cacheControl` y el archivo en el campo sin nombre.
   5. Al terminar bien, el video entra a la lista del editor como un enlace pegado más (`kind: "file"`, `source: publicUrl`). El guardado del producto sigue siendo el que ya existía; nada se publica hasta guardar.
2. **Puerto y adaptador.** `VideoUploadSigner` vive en `catalog/application/ports`; el adaptador (`createSupabaseVideoUploadSigner`, solo `fetch`) en `catalog/infrastructure`; `src/server/container.ts` es el único que lo instancia. El caso de uso, el dominio (`validateVideoUpload`) y la interfaz comparten una sola política (`src/shared/config/video-upload.ts`): el dominio no importa configuración, la recibe como parámetro, como ya hace `parseVideoUrl` con los prefijos de archivo.
3. **Clave de servicio opcional.** `SUPABASE_SERVICE_ROLE_KEY` es una variable de entorno secreta y opcional (`env-schema.ts`, `.env.example`). El origen de Supabase se deriva de `VIDEO_FILE_URL_PREFIXES` (`VIDEO_STORAGE_ORIGIN`): la referencia del proyecto no se repite. La subida pide **base de datos y clave**: el contenedor solo crea el firmante si hay `DATABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`. Sin la clave, o en modo demostración en memoria (desarrollo, pruebas de extremo a extremo) aunque la clave esté en el entorno, el caso de uso responde `video_upload.unavailable`, la página lo sabe de antemano y el editor dice "La subida de archivos no está disponible en este entorno; pega un enlace." sin romper nada.
4. **Bucket público `videos`** (migración `20261105120000_tienda_bucket_videos.sql`, escrita y pendiente de aplicar): `public = true`, `file_size_limit = 52428800` y `allowed_mime_types = {video/mp4, video/webm}`, con `on conflict (id) do update` para que, si el bucket ya existe, se actualicen sus límites. No es un `do nothing`: ese no corregiría un bucket creado a mano con otros límites. Se salta sola si no existe el esquema `storage` (la base de pruebas). **No lleva políticas** sobre `storage.objects`: la subida va por URL firmada con la clave de servicio (que no pasa por RLS), así que `anon` y `authenticated` no tienen ningún permiso de escritura; y, sin política de `select`, nadie puede listar el bucket por la API (un bucket público sirve sus archivos por su URL sin ella).
5. **Tipos y tamaño.** Solo MP4 y WebM, de hasta **50 MB** (52 428 800 bytes), con la extensión coherente con el tipo. Los `.mov` de QuickTime (el formato de grabación del iPhone, HEVC) no se admiten: tienen un mensaje propio que manda a elegir MP4 o WebM, o a pegar un enlace de YouTube o Vimeo. El dominio solo acepta `.mp4` y `.webm` en `product_videos_source` y el reproductor de la ficha es un `<video>` nativo, y no todos los navegadores reproducen el HEVC que graba el iPhone.

   El límite de 50 MB es **el mismo en cuatro lugares**: el bucket (migración), el navegador, el servidor (ambos, `MAX_VIDEO_BYTES`) y el texto que ve la persona (que lo formatea desde esa constante). `video-upload.test.ts` lee la migración y falla si el código y el bucket se separan. Dato **a confirmar** en el panel de Supabase (Storage → Settings): según la documentación de Supabase, en el plan gratuito el límite global de archivo no puede superar 50 MB, y el del bucket no puede ser mayor que el global; no se verificó contra este proyecto.

6. **CSP del panel** (`src/proxy.ts`): `connect-src 'self' https://sehqyucqizmfbfkphgpy.supabase.co` (para el `PUT` del `XMLHttpRequest`) y `media-src 'self' https://sehqyucqizmfbfkphgpy.supabase.co` (para la vista previa del video recién subido). No se abre nada más: el panel sigue sin `frame-src` ni `img-src` de terceros, y el origen sale de `VIDEO_STORAGE_ORIGIN`. La CSP de la tienda (`next.config.ts`) conserva `connect-src 'self'`: la tienda nunca se conecta al almacenamiento, solo reproduce sus archivos (`media-src`).
7. **Interfaz** (`video-upload.tsx`, dentro de la sección "Videos"): "Subir un video desde tu dispositivo" con un `<input type="file" accept="video/mp4,video/webm">` sin `capture` (así el celular ofrece su galería y, donde el sistema lo permite, la cámara, y el computador su selector de archivos; la ayuda de la pantalla lo dice con honestidad: en el celular se elige un video de la galería, en Android también se puede grabar con la cámara y los `.mov` del iPhone no se admiten); validación inmediata con mensajes distintos para tipo no admitido, `.mov`, archivo vacío y archivo muy grande (con su tamaño y el máximo); título precargado con el nombre del archivo; barra de avance con porcentaje y MB, `Cancelar`, aviso `beforeunload` y el resto del formulario quieto mientras sube; confirmación y avisos en una sola región `role="status"` cuyo texto cambia en su lugar, o error (`role="alert"`) con la opción de reintentar; mensaje propio para conexión cortada y para permiso vencido. Respeta el límite de 6 videos.

## Lo que reemplaza

Este ADR revierte, para el panel y solo para firmar subidas, estas decisiones. No se editan los ADR anteriores: su Estado remite aquí.

- [ADR-0021](0021-videos-categorias-y-condiciones.md), Contexto: "La tienda no tiene llaves nuevas ni la llave de servicio de Supabase (ADR-0018 y ADR-0020), y no debe tenerlas."
- [ADR-0021](0021-videos-categorias-y-condiciones.md), decisión 3, origen 2: "La tienda no escribe en el almacenamiento, así que no tiene llaves nuevas ni la llave de servicio." (y que el dueño sube el archivo a mano desde el panel de Supabase).
- [ADR-0021](0021-videos-categorias-y-condiciones.md), alternativa rechazada "Vercel Blob o Supabase Storage con escritura desde la tienda": "contradice el mínimo privilegio del ADR-0018 y el ADR-0020".
- [ADR-0020](0020-panel-de-administracion.md), Estado: "Supabase Storage se usa solo para leer archivos de video públicos que sube el dueño, sin escritura desde la tienda."

**Por qué se revierte.** Dos hechos nuevos: el cliente pidió subir el video como archivo desde el panel, y Vercel no deja pasar un video por la aplicación (cuerpo de 4,5 MB). Sin una credencial de escritura en Storage no hay forma de automatizar la subida; las alternativas que no la necesitan (seguir con la subida a mano, o guardar el video en la base) ya estaban descartadas en el ADR-0021.

**Cómo se acota el riesgo.** La clave de servicio se salta RLS, así que no se reparte:

- **Opcional.** Sin ella todo lo demás funciona; la subida simplemente no está.
- **Solo servidor y solo para firmar.** Se lee en `src/server/container.ts` (que importa `server-only`) y se entrega a un único adaptador que la usa en una sola llamada, la de firmar la subida de un objeto. Nunca lleva prefijo `NEXT_PUBLIC_`, nunca viaja al navegador (la respuesta de la acción lleva solo las dos direcciones) y nunca se escribe en un registro ni en un mensaje de error (el registro lleva una causa breve, como `storage_http_403`).
- **Solo en Production**, en Vercel, y en el `.env.local` del desarrollador; no en vistas previas. Las pruebas de extremo a extremo la fijan vacía (`playwright.config.ts`).
- **Propia y revocable.** Se recomienda una llave secreta nueva (`sb_secret_…`) con el nombre `tienda-videos`, que se revoca por separado si se filtra, sin tocar la base de datos ni nada más.
- **El rol de la base no cambia.** `tienda_app` sigue siendo de mínimo privilegio (ADR-0018); el esquema `tienda` no debe estar expuesto en la API de datos (Project Settings → Data API → Exposed schemas), así que esta clave no llegaría a las tablas de la tienda por esa vía; hay que confirmarlo (paso 1 de la operación), porque la clave se salta RLS en todo el proyecto.
- **Bucket con límites propios** (tamaño y tipos) y **sin políticas de escritura** para `anon` ni `authenticated`.

El riesgo que queda es el de cualquier clave de servicio: quien la obtenga se salta RLS en **todo el proyecto**, no solo en Storage: puede usar con todos los permisos cualquier API de Supabase del proyecto. Lo que la limita es que el esquema `tienda` no esté expuesto en la API de datos (a confirmar, ver los pasos de operación) y que Storage no guarde datos sensibles. Por eso hay que revocar la llave ante cualquier sospecha.

## Seguridad

- **Quién puede pedir una firma:** solo una sesión vigente del panel. La acción valida la sesión en la base antes de hacer nada (`requireAdminForAction`); los `POST` a una Server Action llevan además la verificación de origen de Next.js y la cookie de sesión es `SameSite=Strict` (ADR-0020). No hay ninguna ruta pública que firme.
- **La ruta no la elige el cliente.** El nombre del objeto es un uuid generado en el servidor con la extensión que corresponde al tipo validado; el nombre del archivo del navegador solo se compara con el tipo y nunca llega a la ruta. El adaptador vuelve a comprobar el nombre con una expresión estricta (sin barras, puntos dobles ni consulta) antes de armar la URL, y no copia la URL de la respuesta de Storage.
- **Validación doble** con las mismas reglas y la misma política: en el navegador (para avisar a tiempo) y en el servidor (para no firmar lo que no cumple), más el límite y los tipos propios del bucket, que Storage aplica aunque alguien salte los dos primeros. El tipo se compara con una búsqueda por propiedad propia (`Object.hasOwn`): un `mimeType` como `constructor` no pasa.
- **La clave no sigue a una redirección.** La petición de firma usa `redirect: "error"`: en Node, `fetch` conserva el encabezado `apikey` al saltar a otro origen, así que una redirección se trata como un error de red (`storage_unreachable`) y nunca como una segunda petición con la clave. Una prueba con el `fetch` real contra dos servidores locales lo fija.
- **El navegador no se fía ciegamente de la acción.** Antes de mandar el archivo o de mostrar nada comprueba que `uploadUrl` sea una subida firmada de `VIDEO_STORAGE_ORIGIN` y que `publicUrl` pase `parseVideoUrl` como archivo de la tienda, tal cual; si no, da el aviso de falla de preparación y no sube nada (`isTrustedUploadTicket`, y `putVideo` vuelve a negarse a subir a otro origen). Es defensa en profundidad: la acción es del propio servidor y la CSP del panel ya limita adónde puede conectarse el navegador.
- **Alcance de una URL firmada:** un solo objeto, que no existe todavía; sin `x-upsert`, así que no puede reemplazar nada; vence a las 2 horas (según la documentación de Supabase); no se puede revocar una por una (para revocarlas todas, rotar la clave de firma del proyecto). Sin una sesión del panel no se obtiene ninguna, y la URL solo se devuelve a quien la pidió.
- **Errores sin detalles internos.** La persona ve un mensaje genérico ("No se pudo preparar la subida…"); el registro del servidor lleva solo una causa corta (`storage_unreachable`, `storage_http_403`, `storage_bad_response`), nunca la respuesta de Storage, la clave ni la URL.
- **No se inspecciona el contenido.** El servidor no ve los bytes (van directo a Storage): el bucket filtra por el tipo MIME declarado en el `PUT`, pero no comprueba que el archivo sea de verdad un video. Los únicos que pueden subir son los dos usuarios del panel, que ya pueden publicar texto y enlaces; la tienda solo los reproduce dentro de un `<video>`, nunca los ejecuta. Si algún día suben terceros, hay que revisar firmas de archivo.
- **Riesgo aceptado (M1): sin tope de firmas ni de espacio.** Con una sesión del panel comprometida se pueden firmar y subir archivos de hasta 50 MB sin límite de cantidad, hasta agotar el almacenamiento o la transferencia del plan. Son dos usuarios de confianza y la sesión dura 12 horas. Mitigación de hoy, de operación: tope de gasto y alertas de uso al 80 % en Supabase, y revisar el bucket de vez en cuando. ponytail: contar las firmas por sesión en la base (una función `security definer`, unas 10 por hora) y rechazar el exceso con un código propio.

## Lo que no se hace

- **Archivos huérfanos.** Quitar un video del producto, o abandonar una subida ya terminada sin guardar el producto, deja el archivo en el bucket: la tienda no borra de Storage. ponytail: limpieza manual desde el panel de Supabase; si crece, una tarea programada que compare los objetos del bucket con `tienda.product_videos` y borre los que ninguno use en 7 días (como pide el ADR-0020 para las fotos huérfanas).
- **Compresión ni transcodificación.** El archivo se sube como está, MP4 o WebM. Convertir un `.mov` o reducir el peso exigiría un servicio de video aparte o `ffmpeg` en el navegador. Quien tenga un `.mov` debe exportarlo en MP4 o usar YouTube o Vimeo.
- **Subida reanudable (TUS).** Es un `PUT` normal: si la conexión se corta a la mitad, se empieza de nuevo. Supabase recomienda TUS para archivos de más de 6 MB. ponytail: con 50 MB en una conexión móvil mala puede costar un reintento; con un plan de pago, subir el límite del proyecto y del bucket y pasar a TUS.
- **Vista previa o miniatura de las filas de la lista** ni `VideoObject` para buscadores (ADR-0021). Solo la vista previa del video recién subido.
- **Borrar un archivo desde el panel** y listar el contenido del bucket.

## Alternativas consideradas

- **Que el archivo pase por una Server Action o una ruta de Next.js.** Vercel limita el cuerpo a ~4,5 MB. Rechazada.
- **Vercel Blob (subida desde el cliente).** Otro servicio, otra credencial y otra CSP, cuando el almacenamiento de los videos ya está en Supabase y el `product_videos_source` lo espera. Rechazada.
- **Políticas RLS que dejen subir a `authenticated` o `anon`.** La tienda no usa Supabase Auth (ADR-0018); habría que exponer la escritura a un rol sin sesión de panel. Rechazada.
- **Mantener la subida a mano** (ADR-0021). Es lo que el cliente pidió dejar de hacer. Rechazada.
- **Subida reanudable TUS desde el primer día.** Más código de cliente y credenciales de sesión de Storage; 50 MB no lo justifica todavía. Aplazada.
- **Poner el origen de Supabase también en el `connect-src` de la tienda.** La subida ocurre solo en el panel; relajar la CSP pública sin necesidad. Rechazada.

## Consecuencias

- **La lista de hosts de video pasa de tres lugares a cuatro** y deben cambiar juntos: `src/shared/config/video-hosts.ts`, la CSP de la tienda en `next.config.ts`, la restricción `product_videos_source` de la base y la CSP del panel en `src/proxy.ts` (que ya importa `VIDEO_STORAGE_ORIGIN`, así que solo cambia si cambia esa constante). `video-hosts.test.ts` y `proxy.test.ts` verifican que no se separen.
- La CSP del panel ya menciona a Supabase en dos directivas (`connect-src` y `media-src`); `e2e/panel.spec.ts` lo afirma de forma exacta y la CSP de la tienda conserva `connect-src 'self'`.
- Un video subido desde el panel es un `kind: "file"` más: se guarda, se ordena y se muestra en la ficha exactamente igual que uno pegado por enlace, y la URL pública resultante pasa `parseVideoUrl` sin tocar el `check` de la base.
- Los videos ocupan el almacenamiento y la transferencia del plan de Supabase del dueño; un video pesado muy visto puede agotar la cuota de transferencia (ADR-0021).
- La subida **no se probó contra el Storage real** en esta obra (nadie escribió en el Storage ni en la base reales): el endpoint, los encabezados y el formato del cuerpo se tomaron de la documentación y del código de supabase-js, y el adaptador se probó con `fetch` simulado. La primera subida real, con un video pequeño, es el último paso de la lista de abajo.
- En modo demostración (`DATABASE_URL` vacía) la subida queda no disponible aunque la clave esté definida: nada de lo que se pruebe con datos de mentira firma ni sube al bucket real (`container.test.ts` lo fija). Lo contrario también cuenta: el `.env.local` del desarrollador apunta a la base de producción, así que con la clave definida allí una subida de prueba cae en el bucket real.

## Operación: pasos para el dueño del proyecto

1. **Antes de tocar nada, revisar lo que ya hay (solo lectura).** En el SQL Editor de Supabase, correr estas dos consultas y confirmar que no existe ya un bucket `videos` privado ni hay políticas `select` abiertas sobre `storage.objects`:

   ```sql
   select id, public, file_size_limit, allowed_mime_types from storage.buckets;
   select policyname, cmd, roles, qual from pg_policies where schemaname = 'storage';
   ```

   Además, confirmar en Project Settings → Data API que "Exposed schemas" **no** incluye `tienda` (la clave de servicio se salta RLS en todo el proyecto, no solo en Storage), y en Storage → Settings que el "Upload file size limit" del proyecto sea de al menos 50 MB (en el plan gratuito no puede ser mayor).

2. **Aplicar la migración del bucket.** En el SQL Editor, pegar y correr `supabase/migrations/20261105120000_tienda_bucket_videos.sql`. Ojo: la migración no hace nada si no existe el esquema `storage` (`to_regclass`), así que correrla en la base equivocada **parece un éxito sin haber creado nada**. Verificar después en Storage → Buckets es obligatorio: debe existir `videos`, público, de 50 MB y con los tipos `video/mp4` y `video/webm`.
3. **Crear la llave.** En Project Settings → API Keys, crear una secret key con el nombre `tienda-videos` (`sb_secret_…`); si el proyecto aún solo muestra las llaves heredadas, sirve la `service_role`. Copiarla una sola vez.
4. **Ponerla en Vercel.** En Settings → Environment Variables, crear `SUPABASE_SERVICE_ROLE_KEY` **solo en Production**, marcada como sensible, sin Preview ni Development. Volver a desplegar. En el primer despliegue con esta variable (y con la validación TLS de la base, que falla cerrada: si no valida, la tienda no habla con la base), hacer enseguida una prueba de humo de `/`, `/catalogo` y el panel; una alerta real aquí es una caída, no un aviso.
5. **Probar.** En el panel, abrir un producto, sección "Videos", subir un MP4 pequeño, guardar y abrir la ficha en la tienda para reproducirlo. Si falla, el registro de Vercel dice "No se pudo firmar la subida de un video" con una causa: `storage_http_404` es que falta el bucket; `storage_http_401` o `storage_http_403`, que la clave está mal copiada o es de otro proyecto.
6. **Anotar cómo sirve Storage el archivo.** Tras la primera subida real, hacer un `HEAD` a la URL pública del objeto (por ejemplo, `curl -I <enlace del video>`) y anotar el `Content-Type` y las cabeceras de seguridad que devuelve (en especial `X-Content-Type-Options: nosniff`). Si no hay `nosniff`, tenerlo presente: el bucket solo filtra por el tipo declarado al subir.
7. **Límites de gasto.** En Supabase, activar el tope de gasto y las alertas de uso al 80 % (almacenamiento y transferencia), y mirar el bucket de vez en cuando: es la mitigación del riesgo M1.
8. Si la clave se filtra o se sospecha: revocar `tienda-videos` en Supabase, crear otra y actualizar la variable. Mientras tanto, la tienda y el resto del panel siguen funcionando.
