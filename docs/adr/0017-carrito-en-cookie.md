# ADR-0017: Carrito en una cookie y cotizaciones en memoria

## Estado

Aceptada

## Fecha

2026-10-17

## Contexto

El prototipo aprobado tiene carrito (requisito C7) y página de contacto con cotización por correo (C9). La tienda no tiene cuentas de cliente ni base de datos todavía (ADR-0008), las páginas del catálogo se prerenderizan y viven en caché (ADR-0006), y el precio siempre lo calcula el servidor (ADR-0012).

## Decisión

### Carrito

- El carrito vive en una cookie `carrito` (`httpOnly`, `sameSite=lax`, segura en https, 30 días) con solo `productId` y cantidad. No guarda precios.
- Las operaciones son Server Actions: agregar, cambiar cantidad, quitar y "Enviar pedido por WhatsApp". Cada una vuelve a consultar el catálogo: disponibilidad, máximo por producto y precio vigente salen del servidor.
- Las reglas están en el dominio de pedidos (`domain/cart.ts`): una pieza única entra una sola vez, las unidades van de 1 al máximo del producto y caben hasta 30 productos distintos (los mismos que admite un pedido).
- Al leer la cookie se valida con zod; si está dañada o manipulada, el carrito queda vacío en lugar de fallar. Los productos repetidos se unen en una línea.
- La vista del carrito es un caso de uso de pedidos (`viewCart`): devuelve las líneas con el precio vigente (cada cantidad ajustada al máximo del producto), lo que entra al pedido (sin agotados) y el total. La página y "Enviar pedido por WhatsApp" usan el mismo resultado; la página solo le suma la foto y el nombre del catálogo.
- Cada escritura (agregar, cambiar, quitar) consulta el catálogo por todo el carrito y guarda la cookie depurada: sin productos retirados u ocultos, que si no ocuparían cupo de los 30 y unidades del contador.
- El carrito se lee sin caché: con `"use cache"` la clave sería el contenido de cada cookie y lo mostrado podría diferir de lo que se cobra. La lectura espera una petición real (`connection()`), porque la cookie existe en el prerender en tiempo de ejecución pero la hora no se puede leer ahí.
- La página `/carrito` se renderiza en el servidor (sin esperar JavaScript) y el contador del encabezado es un hueco dinámico dentro de `Suspense`: el resto de cada página sigue prerenderizado.
- Sin JavaScript, "Agregar" y los botones del carrito funcionan como formularios normales.

### Cotización por correo

- Módulo `quotes` con su dominio (nombre, celular colombiano de 10 dígitos que empieza por 3, correo, autorización de datos según la Ley 1581 de 2012), caso de uso y puerto `QuoteInbox`.
- ponytail: el adaptador actual guarda las solicitudes en memoria con tope de 1.000. Antes de publicar se reemplaza por un adaptador de correo (por ejemplo Resend) en `src/server/container.ts`. Mientras tanto, en producción (`VERCEL_ENV` o `APP_ENV` en `production`) la página de contacto no muestra el formulario: invita a escribir al correo o por WhatsApp, no recoge datos personales y el servidor lo avisa en los registros (`src/server/quotes.ts`).

## Alternativas consideradas

- **Carrito en `localStorage`**: deja las páginas totalmente estáticas, pero la página del carrito tendría que pedir los precios con JavaScript después de cargar (lento con mala señal, requisito N3) y no funciona sin JavaScript. Rechazada.
- **Carrito en base de datos con sesión anónima**: más piezas sin necesidad mientras no haya pagos en línea. Se puede migrar después: la cookie solo tiene ids y cantidades.

## Consecuencias

- Cada visita lee la cookie para el contador; es una lectura local y no toca el catálogo. Una cookie editada a mano puede mostrar un contador distinto hasta la siguiente escritura, que la depura.
- El carrito no se comparte entre dispositivos. Si se agregan cuentas de cliente, el carrito pasa a la base de datos con el mismo dominio.
- Las cotizaciones se pierden al reiniciar hasta conectar el correo (pendiente en la hoja de ruta).
