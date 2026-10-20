# ADR-0017: Carrito en una cookie y cotizaciones guardadas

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

- Módulo `quotes` con su dominio (nombre, celular colombiano de 10 dígitos que empieza por 3, correo), caso de uso y puerto `QuoteInbox`.
- Dos aceptaciones separadas y obligatorias, cada una con su documento al lado: los Términos y condiciones y la autorización de tratamiento de datos según la Política de privacidad (Ley 1581 de 2012). El servidor valida las dos. Se guarda la prueba: versión (fecha de vigencia de `STORE.legal`) y hora de aceptación de cada documento.
- Las solicitudes se guardan en PostgreSQL (`tienda.quote_requests`, ADR-0018); en producción la base es obligatoria, así que el formulario se muestra también allí. Sin base de datos (desarrollo y pruebas) se usa una bandeja en memoria con tope de 1.000.
- ponytail: el aviso por correo al negocio está pendiente (roadmap, C9). Hasta entonces el dueño consulta las solicitudes en la base de datos (y, en la fase 3, en el panel).

## Alternativas consideradas

- **Carrito en `localStorage`**: deja las páginas totalmente estáticas, pero la página del carrito tendría que pedir los precios con JavaScript después de cargar (lento con mala señal, requisito N3) y no funciona sin JavaScript. Rechazada.
- **Carrito en base de datos con sesión anónima**: más piezas sin necesidad mientras no haya pagos en línea. Se puede migrar después: la cookie solo tiene ids y cantidades.

## Consecuencias

- Cada visita lee la cookie para el contador; es una lectura local y no toca el catálogo. Una cookie editada a mano puede mostrar un contador distinto hasta la siguiente escritura, que la depura.
- El carrito no se comparte entre dispositivos. Si se agregan cuentas de cliente, el carrito pasa a la base de datos con el mismo dominio.
- Las cotizaciones quedan en la base de datos; el correo al negocio es un adaptador más del puerto `QuoteInbox` cuando se conecte.

## Historial

- 2026-10-17: versión inicial (cotizaciones en memoria; en producción el formulario no se mostraba).
- 2026-10-19: las cotizaciones se guardan en PostgreSQL (ADR-0018), el formulario se muestra en producción y pide dos aceptaciones separadas con su prueba (versión y hora).
