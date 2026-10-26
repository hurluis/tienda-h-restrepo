# ADR-0013: Protección de la superficie pública

## Estado

Aceptada. Lo que trata de pedidos guardados (tope en memoria, deduplicación, historial y número del pedido) quedó sin objeto con el [ADR-0019](0019-pedidos-solo-por-whatsapp.md); la CSP con nonce del panel se aplicó con el [ADR-0020](0020-panel-de-administracion.md). La CSP de la tienda se amplió con `frame-src` (YouTube sin cookies y Vimeo) y `media-src` (el almacenamiento público de Supabase) para los videos de producto ([ADR-0021](0021-videos-categorias-y-condiciones.md)). Ver el historial.

## Fecha

2026-10-16

## Contexto

La auditoría de seguridad de la base (sin panel todavía) confirmó que el precio no se puede manipular, que no hay redirección abierta ni XSS y que la entrada se valida en el servidor. También encontró riesgos en lo que ya está público:

1. **Pedidos falsos en masa.** La Server Action de pedido es un endpoint público: desde un portátil se registraron unos 377 pedidos por segundo. Hoy agota la memoria; con base de datos llenaría el historial del panel (A8) de basura.
2. **Sin encabezados de seguridad.** Una página ajena podía meter la tienda en un iframe (clickjacking). Con el panel sería grave.
3. **URLs inventadas.** Con Cache Components, cada `/producto/<inventado>` se renderiza y se guarda en la caché ISR, aunque termine en `notFound()`.
4. **Configuración degradada en silencio.** Sin variables, producción usaba `localhost` y un WhatsApp vacío.
5. **Números de pedido secuenciales.** Revelan el volumen de pedidos y cualquiera puede citar un número ajeno en el chat.

## Decisión

**Ya aplicado:**

- Tope al repositorio de pedidos en memoria (los últimos 1.000) y aviso en los registros de producción, en el primer uso del contenedor, mientras no haya base de datos.
- Encabezados en `next.config.ts`: CSP estática (sin nonce, compatible con el prerender del ADR-0006), `frame-ancestors 'none'`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. `form-action` incluye `wa.me` y `api.whatsapp.com` porque, sin JavaScript, el pedido termina en una redirección a WhatsApp. Una prueba de extremo a extremo los verifica.
- Configuración estricta en producción (`VERCEL_ENV=production` o `APP_ENV=production`): URL pública con https y número de WhatsApp obligatorios; el servidor no arranca sin ellos (`src/instrumentation.ts`).
- `npm audit --omit=dev --audit-level=high` en CI.
- Cotización por correo: campo trampa oculto (`website`) que solo llenan los robots; el servidor descarta esos envíos con la misma confirmación que ve una persona. La autorización de datos nombra su finalidad (responder la solicitud de cotización, Ley 1581) y es una casilla distinta de la de los Términos. Las solicitudes se guardan en la base de datos (ADR-0017 y ADR-0018).
- Base de datos con un rol de mínimo privilegio y RLS (ADR-0018): aunque alguien tomara el control de la aplicación, no podría leer pedidos ni cotizaciones, ni modificar el catálogo.
- El carrito se lee sin caché (la clave sería el contenido de cada cookie) y cada escritura depura la cookie con el catálogo vigente (ADR-0017).

**Obligatorio antes de recibir pedidos reales (fase de base de datos):**

- Límite de frecuencia por IP en las acciones que registran pedidos o reciben datos personales (`orderProductAction`, `sendCartOrderAction` y `requestQuoteAction`), con el contador en la base de datos (no en memoria: en serverless no se comparte). La IP se guarda como hash con sal (Ley 1581).
- Deduplicación: misma IP y mismo producto en menos de 10 minutos reutiliza el pedido pendiente.
- En el hosting: regla de firewall o límite de frecuencia para **todo POST** a la tienda y para `GET /producto/*`, `/catalogo/*` y `/carrito` (en Vercel, Firewall; autoalojado, un proxy con límite o un `cacheHandler` con tope). No basta filtrar por el encabezado `next-action`: Next.js también ejecuta una Server Action que llega como formulario multipart con el campo `$ACTION_ID` (así funcionan los formularios sin JavaScript). `/carrito` se renderiza en cada visita y consulta el catálogo, así que también cuenta.

**Fase del panel:**

- El panel muestra líneas, total y hora de cada pedido para que el dueño compare con el mensaje recibido. Opcional: un código corto aleatorio en el mensaje (`P-000143 · 7KQ2`). Nunca una consulta pública de pedidos por número.
- CSP con nonce y `strict-dynamic` solo para la ruta del panel (que ya es dinámica por la sesión).

## Alternativas consideradas

- **Límite de frecuencia en memoria del proceso**: en serverless cada instancia tiene su propio contador; no protege. Rechazada.
- **CAPTCHA en el botón de pedido**: frena a personas reales en celulares lentos y choca con "pedir en un toque". Rechazada mientras el límite por IP y el firewall sean suficientes.
- **CSP con nonce en toda la tienda**: obliga a renderizar cada página en cada visita y pierde el armazón estático. Rechazada para la tienda.

## Consecuencias

- Agregar un servicio externo nuevo (analítica, mapas, pasarela) exige ampliar la CSP en `next.config.ts`; si no, el navegador lo bloquea.
- La ruta "secreta" del panel quedará escrita en el código: el repositorio debe ser privado y la ruta no puede ser la del prototipo (`gestion-x7k2`, que aparece en `docs/`). Tampoco se reutilizan las contraseñas de demostración de `docs/design/prototipo-aprobado/credenciales-demo.md`.
- HSTS se envía fuera de desarrollo (en Vercel ya viene de serie; cubre el autoalojamiento).

## Historial

- 2026-10-16: versión inicial.
- 2026-10-18: tras la segunda auditoría, la regla del hosting cubre todo POST (no solo el encabezado `next-action`) y `/carrito`; el límite por IP incluye el envío del carrito y la cotización; se agregaron el campo trampa, la finalidad de la autorización y el formulario oculto en producción sin correo.
- 2026-10-19: las cotizaciones se guardan en la base (el formulario ya se muestra en producción) y la tienda usa un rol de base de datos de mínimo privilegio (ADR-0018). Siguen pendientes el límite por IP y la deduplicación.
- 2026-10-20: los pedidos ya no se guardan (ADR-0019), así que el tope de pedidos en memoria, la deduplicación y lo que el panel iba a mostrar de cada pedido ya no aplican. Sigue pendiente el límite por IP de la cotización (`requestQuoteAction`), y la regla de firewall del hosting sigue cubriendo todo POST, también los pedidos. La CSP con nonce del panel está en `src/proxy.ts` (ADR-0020).
- 2026-10-26: la CSP de la tienda permite `frame-src https://www.youtube-nocookie.com https://player.vimeo.com` y `media-src 'self' https://sehqyucqizmfbfkphgpy.supabase.co` para los videos de producto; es la ampliación que la sección Consecuencias anunciaba para todo servicio externo nuevo ([ADR-0021](0021-videos-categorias-y-condiciones.md)).
