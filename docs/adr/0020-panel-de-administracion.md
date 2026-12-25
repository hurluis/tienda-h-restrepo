# ADR-0020: Panel de administración con la sesión validada en la base de datos

## Estado

Aceptada. `tienda.admin_save_products` guarda también los videos del producto en `tienda.product_videos`, y la CSP de la tienda se amplió para reproducirlos ([ADR-0021](0021-videos-categorias-y-condiciones.md)). Las fotos de ejemplo de `/public` (punto 13) se reemplazaron por las del catálogo real inicial en `public/images/productos`; las fotos que sube el panel siguen en PostgreSQL. Supabase Storage se usa solo para leer archivos de video públicos que sube el dueño, sin escritura desde la tienda. Reemplazado en parte por el [ADR-0023](0023-subida-de-videos-desde-el-panel.md): desde el 2026-11-05 el panel sube videos al bucket `videos` con una URL firmada que crea el servidor con una clave de servicio opcional, y la CSP del panel (punto 11) admite ese almacenamiento en `connect-src` y `media-src`. El certificado del servidor ya se valida (ver Consecuencias).

## Fecha

2026-10-20

## Contexto

- La fase 3 del roadmap pide un panel en una ruta oculta para dos usuarios (dueño y desarrollador) con los requisitos A1–A13 y las medidas de seguridad de la sección 3.1: contraseñas con bcrypt, límite de intentos, HTTPS, sesión validada en el servidor en cada acción, cookies seguras, `noindex` y dos usuarios separados.
- El ADR-0018 conecta la tienda a PostgreSQL solo como `tienda_app`, un rol de mínimo privilegio que lee el catálogo. El panel necesita escribir productos y fotos.
- La tienda no usa supabase-js ni Supabase Auth (ADR-0018): todo pasa por postgres.js y el esquema `tienda`, que la API de datos no expone.
- El requisito A2 exige foto en todo producto nuevo, y la sección 4.2 pide fotos redimensionadas, con fondo blanco y tamaño consistente.

## Decisión

### Cuentas y contraseñas

1. Tabla `tienda.admin_users` (correo, nombre, rol `owner` o `developer`, hash bcrypt). Quitar un acceso es borrar su fila, sin tocar la otra (sección 3.1.8).
2. Las contraseñas se guardan con bcrypt de costo 12 (sección 3.1.2) y se verifican **dentro de la base** con `pgcrypto` (`extensions.crypt`). Sin dependencias npm nuevas. Las cuentas se crean fuera de las migraciones con el hash calculado en el equipo del desarrollador: la contraseña en claro nunca pasa por la base, los registros ni el repositorio.

### Sesión

3. `tienda.admin_sign_in(correo, contraseña, origen)` devuelve un token aleatorio de 256 bits. La base guarda solo su sha256 (`tienda.admin_sessions`). La sesión vence a las 12 horas o tras 2 horas sin uso (sección 3.1.6).
4. La cookie `__Secure-jhr-panel` es `HttpOnly`, `Secure` y `SameSite=Strict`, y su `Path` es la ruta del panel: el navegador no la envía a la tienda pública.
5. Cada página y cada Server Action del panel llama `requireAdmin()` en `src/server` (sección 3.1.5). Además, **la base vuelve a validar la sesión en cada escritura**: `tienda_app` no tiene permisos sobre las tablas del panel y solo puede escribir llamando a funciones `security definer` (`admin_save_products`, `admin_save_photo`) que reciben el token y lo comprueban. Con la credencial de la base sola, sin una sesión vigente, no se puede modificar el catálogo.
6. Las lecturas del panel no pasan por la caché de Next.js, y la sesión nunca se lee dentro de `"use cache"`. Al guardar se invalida la caché pública con `updateTag(CATALOG_CACHE_TAG)` (ADR-0006).

### Límite de intentos (sección 3.1.3)

7. Lo aplica la misma función de ingreso. Por (correo, origen), desde el quinto fallo se bloquea 1, 2, 4… minutos, hasta 1 hora. Por origen, 30 minutos tras 20 fallos. El contador se reinicia tras una hora sin fallos.
8. No hay bloqueo solo por correo: permitiría a cualquiera dejar al dueño por fuera a propósito. La respuesta y el costo son iguales exista o no el correo (hash bcrypt de relleno).
9. Las llaves del contador son hashes con una sal que se genera en la base y no sale de ella: no se guardan la IP ni el correo intentado (Ley 1581). El origen es la IP del cliente según el encabezado del hosting (`x-forwarded-for` en Vercel).

### Ruta y encabezados

10. La ruta no se escribe en la documentación. Es distinta de la del prototipo (`gestion-x7k2`, que aparece en `docs/`). Vive en `src/shared/config/panel-routes.ts`, no se enlaza desde la tienda y no aparece en el sitemap ni en robots.txt. La ocultación es solo una capa extra.
11. `src/proxy.ts` pone en el panel una CSP con nonce y `strict-dynamic`, `X-Robots-Tag: noindex, nofollow` y `Cache-Control: private, no-store`. La CSP estática de la tienda (ADR-0013) deja de aplicarse a esa ruta; los demás encabezados de seguridad, sí.

### Fotos

12. El navegador reduce cada foto a 1200 × 1200 px, con fondo blanco, en WebP, antes de subirla (sección 4.2). El servidor la valida por su firma (WebP, JPEG o PNG) y por tamaño (hasta 1,5 MB) y la guarda en `tienda.product_photos` con `admin_save_photo`. Si la misma foto se sube dos veces, se guarda una sola.
13. La tienda sirve las fotos en `/fotos/<uuid>` con `Cache-Control: public, max-age=31536000, immutable`. Así no hace falta otro servicio, otra credencial ni ampliar la CSP. Las fotos de ejemplo de `/public` siguen igual.

### Desarrollo y pruebas

14. Sin `DATABASE_URL`, el panel usa adaptadores en memoria. La cuenta de demostración (`PANEL_DEMO_EMAIL` y `PANEL_DEMO_PASSWORD`, de 16 caracteres o más) solo se acepta fuera de producción y sin base de datos; `env-schema.ts` la rechaza en producción. El autenticador en memoria aplica la misma política de intentos. Las pruebas de extremo a extremo la usan.

## Alternativas consideradas

- **Supabase Auth con supabase-js**: resuelve contraseñas y sesiones, pero obliga a exponer la API de datos o a usar la llave de servicio, y sus cookies no pueden ser `HttpOnly` si el navegador las necesita. Además rompe el modelo del ADR-0018. Rechazada.
- **Un rol de base de datos con permisos de escritura para el panel** (`DATABASE_ADMIN_URL`): otra credencial secreta, y quien la obtenga escribe sin sesión. Rechazada.
- **bcrypt o argon2 en Node**: una dependencia nueva, y el límite de intentos y la sesión necesitarían varias sentencias (`sql.begin` no sirve con el pooler, ADR-0018). Rechazada.
- **Bloqueo por cuenta** (`intentos_fallidos` y `bloqueado_hasta` en el usuario, como sugería la sección 4.1): deja al dueño por fuera ante cualquiera que conozca su correo. Se reemplazó por el límite por (correo, origen) y por origen.
- **Fotos en Supabase Storage o Vercel Blob**: otro servicio y otra llave secreta, y ampliar la CSP. Con decenas de productos, PostgreSQL basta. Rechazada por ahora.

## Consecuencias

- Las tablas del panel se aplicaron con el conector de Supabase. Las funciones (`20261020083100_tienda_panel_funciones.sql`) y el retiro de pedidos (`20261020083200_tienda_sin_pedidos.sql`) contienen `delete`/`drop`, y el conector no las ejecuta sin una confirmación que no llega a esta sesión: las aplicó el dueño del proyecto en el SQL Editor y quedaron registradas en el historial con una referencia a su archivo. Se verificaron en producción dentro de una transacción revertida (ingreso, bloqueo al quinto fallo, sesión, guardado con y sin sesión, fotos y salida).
- El asesor de seguridad de Supabase marca como informativo "RLS sin políticas" en `admin_users`, `admin_sessions`, `admin_sign_in_throttle` y `secrets`. Es intencional: ningún rol las lee ni escribe directamente; solo las funciones `security definer`.
- Las fotos ocupan espacio en la base (unos 100–200 KB cada una). Las que se suben y no terminan en ningún producto quedan huérfanas. ponytail: limpieza manual; si crecen, una tarea programada que borre las que no use ningún producto en 7 días.
- Sin "Enforce SSL" ni validación del certificado (pendiente del ADR-0018), la contraseña del ingreso viaja cifrada pero sin validar el servidor. Se debe completar antes de abrir el panel en producción. (2026-11-05: el certificado ya se valida en el cliente contra la raíz de Supabase, `src/shared/infrastructure/supabase-ca.ts`; falta activar "Enforce SSL" en el proyecto, ver el ADR-0018.)
- Si se cambia la ruta del panel, hay que cambiar también el `matcher` de `src/proxy.ts` y la expresión de `next.config.ts`, que no admiten variables.
- El límite de intentos no serializa los ingresos simultáneos: varias peticiones en paralelo leen el contador antes de que la primera registre su fallo, así que una ráfaga puede probar más de 5 contraseñas antes del bloqueo. Se acepta por ahora porque las contraseñas son aleatorias de 24 caracteres y bcrypt de costo 12 limita cada intento. ponytail: si se agregan cuentas con contraseñas elegidas por personas, tomar `pg_advisory_xact_lock` por origen y por (correo, origen) al inicio de `tienda.admin_sign_in`.
- Cambiar una contraseña no cierra las sesiones abiertas de esa cuenta: al hacerlo a mano, borrar también sus filas de `tienda.admin_sessions`.
- El cambio de contraseña y la recuperación por correo no están en el panel. Hoy se hacen calculando un hash nuevo y actualizando la fila en Supabase.
