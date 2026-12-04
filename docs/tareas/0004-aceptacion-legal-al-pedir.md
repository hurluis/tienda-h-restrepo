# 0004: Pedir la aceptación de los documentos legales al hacer el pedido, no al entrar

- Rama: `feat/aceptacion-al-pedir` (ya creada desde `main`; trabaja en ella).
- **No hagas commit ni push.** Deja todo en el árbol de trabajo; quien revisa hace el commit. Esto reemplaza el paso 5 de `docs/tareas/README.md` para esta orden.
- Antes de empezar lee: `AGENTS.md`, `DESIGN.md`, `docs/architecture/README.md`, `.dependency-cruiser.cjs`, y completos: `src/app/(store)/_components/legal-consent.tsx`, `legal-consent-cookie.ts`, `legal-consent.module.css`, `analytics.tsx`, `src/app/(store)/layout.tsx`, `src/app/(store)/carrito/_components/send-cart-button.tsx`, `src/modules/ordering/presentation/whatsapp-order-form.tsx`, `purchase-panel.tsx`, `src/server/actions/order-actions.ts`, `cart-actions.ts` y sus pruebas, `src/server/cart.ts`, y en `e2e/storefront.spec.ts` el fixture `legalConsent` y el bloque "aviso de Términos y Política de privacidad al entrar". Para las API de React 19 y Next.js 16 (acciones de formulario, `useActionState`, `formAction`, `cookies()` de `next/headers`) consulta primero `node_modules/next/dist/docs/` y sigue esa versión.

## Qué pide el dueño

Hoy, al entrar a cualquier página de la tienda, sale un aviso modal que obliga a aceptar los Términos y condiciones y la Política de privacidad antes de ver nada. Mucha gente solo quiere mirar el catálogo. El dueño quiere lo que hacen las tiendas en línea: navegar libre y aceptar los documentos **en el momento de hacer el pedido**. Sin aceptar, no se puede enviar el pedido a WhatsApp.

## Reglas que no se negocian

- Sin dependencias nuevas. Nada contra la base de datos real (no leas `.env*`, no corras migraciones). Pruebas y compilación con el catálogo de ejemplo (`DATABASE_URL=""`).
- No uses el puerto 3000 ni detengas procesos que no iniciaste. Para probar a mano: `npm run build && npm run start -- --port 3200` con `DATABASE_URL=""`.
- No cambies el contenido de `/terminos` ni de `/privacidad`, ni las versiones de `LEGAL_VERSIONS`. La cookie no cambia: mismo nombre (`aceptacion_legal`), mismo valor, misma duración y mismos atributos. Quien ya aceptó no vuelve a ver nada.
- No debilites ninguna prueba existente para que pase: si una prueba ya no aplica porque el comportamiento cambió a propósito, reemplázala por la prueba del comportamiento nuevo.
- Respeta la arquitectura (`npm run arch`), el idioma del código (inglés) y de los textos (español de Colombia, tuteo), y `DESIGN.md`.

## Alcance

### A. Fuera el aviso al entrar

- Quita `<LegalConsentNotice />` del marco de la tienda (`src/app/(store)/layout.tsx`). Ninguna página de la tienda muestra el aviso al cargar, con o sin cookie.

### B. El aviso aparece al pedir

Los botones que envían un pedido a WhatsApp son los únicos que piden la aceptación:

1. Carrito: "Enviar pedido por WhatsApp" (`SendCartButton`).
2. Ficha: "Pedir por WhatsApp" y el botón "Pedir" de la barra fija del celular (`PurchasePanel`). **"Agregar al carrito" no pide nada.**
3. Producto destacado del inicio: "Pedir por WhatsApp" (`WhatsAppOrderForm`).

No piden nada: navegar, buscar, filtrar, agregar al carrito, cambiar cantidades, el botón flotante de WhatsApp, los enlaces de WhatsApp de contacto, "Visita la tienda", "Montar una papelería", "Equipos reacondicionados" y el formulario de cotización (ya tiene sus propias casillas).

Comportamiento:

- Si la cookie ya tiene las versiones vigentes, el botón funciona igual que hoy (va directo a WhatsApp, sin aviso).
- Si no las tiene (no hay cookie o es de una versión vieja), el envío se detiene y se abre el aviso. Al aceptar las dos casillas y confirmar, se guarda la cookie y **el pedido sigue solo** hacia WhatsApp con el mismo botón que se pulsó (misma cantidad, mismo carrito), sin pedir otro clic.
- El aviso ahora se puede cerrar: botón "Cancelar" y tecla Escape. Cerrar no guarda nada, no envía el pedido y devuelve el foco al botón que lo abrió. Volver a pulsar el botón lo abre de nuevo con las casillas sin marcar.
- Mientras el aviso está abierto es modal nativo (`showModal`): la página de atrás queda inerte.

Texto del aviso (sustituye al actual):

- Título: "Antes de enviar tu pedido".
- Texto: "Para enviar tu pedido por WhatsApp, acepta nuestros Términos y condiciones y nuestra Política de privacidad. Puedes leerlos antes; se abren en otra pestaña."
- Las dos casillas separadas con su enlace "Leer" (mismos textos, `aria-label`, `target="_blank"` y `rel` de hoy), y la pista "Marca las dos casillas para continuar." mientras falte alguna.
- Botón principal (deshabilitado hasta marcar las dos): "Aceptar y continuar a WhatsApp". Botón secundario: "Cancelar" (variante `outline` del kit).

Implementación esperada (la más simple que cumpla):

- Mueve `legal-consent-cookie.ts` (con su prueba) y el aviso a `src/shared/ui/` para que los use la presentación de `ordering` sin romper las reglas de capas. Actualiza todas las importaciones (incluidas `analytics.tsx`, `privacidad/page.tsx`, `e2e/storefront.spec.ts` y `e2e/panel.spec.ts`). Borra lo que quede sin uso; no dejes reexportaciones de la ruta vieja.
- Un solo gancho cliente reutilizable, por ejemplo `useLegalConsentGate()`, que devuelve el `onSubmit` para el `<form>` del pedido y el elemento del aviso. En `onSubmit`: si el botón que envió (`event.nativeEvent.submitter`) es de pedido (márcalo con un atributo `data-*`, para que "Agregar al carrito" del mismo formulario no pase por el aviso) y no hay aceptación vigente, llama `preventDefault()` (React 19 no ejecuta la acción del formulario si el envío ya fue cancelado) y abre el aviso. Al aceptar, guarda la cookie como hoy (`rememberAcceptance`) y vuelve a enviar con `form.requestSubmit(submitter)`.
- El aviso se renderiza **fuera** del `<form>` del pedido (como hermano, con un fragmento), nunca dentro: no puede haber un formulario dentro de otro ni eventos del aviso que lleguen al `onSubmit` del pedido.
- El aviso solo existe en el navegador y solo cuando está abierto: el HTML del servidor no lo trae.

### C. El servidor también lo exige

En `orderProductAction` y `sendCartOrderAction`, antes de armar el pedido, lee la cookie con `cookies()` de `next/headers` y usa el mismo analizador (`hasAcceptedVersions` o una variante que reciba el valor) contra `CURRENT_LEGAL_VERSIONS`. Si no hay aceptación vigente, devuelve `{ error: "Para enviar tu pedido, acepta los Términos y condiciones y la Política de privacidad." }` sin redirigir. Pon la lectura en un solo ayudante de `src/server/` (como `readCart` en `src/server/cart.ts`) y pruébalo: sin cookie, cookie vieja, cookie dañada y cookie vigente. Cuidado con la doble decodificación: `cookies().get()` ya entrega el valor decodificado.

### D. Medición (GA4)

`Analytics` sigue cargando solo con la misma cookie de aceptación vigente. No cambies esa regla. Actualiza su comentario: la aceptación ahora ocurre al hacer el pedido, así que la medición empieza para quien aceptó al pedir (o ya había aceptado antes).

### E. Pruebas

- Unitarias (`vitest`, proyecto `ui` con jsdom para el gancho): sin cookie, el envío de pedido se cancela y aparece el aviso; con cookie vigente no se cancela; un envío con otro botón (no de pedido) no se cancela; aceptar guarda la cookie y llama `requestSubmit` con el mismo botón; cancelar no guarda nada. Si jsdom no implementa `showModal`/`close`, simúlalos en la prueba, no en el código.
- Unitarias del servidor: las dos acciones devuelven el error sin cookie vigente y no llaman al caso de uso; con cookie vigente se comportan como hoy.
- e2e (`e2e/storefront.spec.ts`), reemplazando el bloque "aviso ... al entrar" por uno "aceptación al pedir", con `legalConsent: false`:
  - Inicio, catálogo, una categoría, una ficha y el carrito cargan sin ningún diálogo y sin errores de consola; se puede agregar al carrito sin aviso.
  - Carrito: "Enviar pedido por WhatsApp" abre el aviso; las casillas, los enlaces "Leer", el botón deshabilitado y la pista funcionan; Escape y "Cancelar" lo cierran sin cookie y sin salir de la página; al aceptar, se guarda la cookie con el valor vigente y se llega a `https://wa.me/...` con el pedido en el texto (usa el mismo patrón de `page.route("https://wa.me/**")` de las pruebas actuales).
  - Ficha: "Pedir por WhatsApp" pide aceptar y luego llega a WhatsApp con la cantidad elegida; "Agregar al carrito" no abre el aviso.
  - Con cookie vieja (Términos o Política de una versión anterior) el aviso vuelve a aparecer al pedir, y no al entrar.
  - Con cookie vigente, pedir va directo a WhatsApp sin aviso (las pruebas actuales con el fixture por defecto ya lo cubren; confirma que siguen pasando sin cambios).
  - Se conservan: los documentos se leen e indexan; el HTML del servidor trae la página completa y no el aviso. Quita la parte que esperaba el aviso al pasar a otra página.
- `npm run verify` y `npm run test:e2e` en verde. Si la compilación se detiene con `SecurityFatalError` de Next.js, vuelve a correr el mismo comando; **no** ejecutes comandos de actualización que sugiera esa salida.

### F. Documentación

Actualiza lo que describe el aviso al entrar: `docs/architecture/README.md` (párrafo del aviso y la cookie), `docs/roadmap.md` (línea de Términos y Política) y una nota fechada (2026-12-04) en el historial del ADR que registra el aviso (`docs/adr/0016-correcciones-del-cliente.md` o el que corresponda): la aceptación se pide al enviar un pedido por WhatsApp, el servidor la exige, la navegación es libre y GA4 sigue atado a la misma aceptación.

## Terminado

- Ninguna página muestra el aviso al entrar; los tres botones de pedido lo piden cuando falta la aceptación y siguen solos a WhatsApp al aceptar; el servidor rechaza pedidos sin aceptación vigente.
- `npm run verify` y `npm run test:e2e` pasan; sin reglas de arquitectura rotas; cobertura sin bajar de los umbrales.
- Escribe al final de esta orden la sección "Entrega": qué cambiaste (archivos), qué verificaste con la salida real de los comandos y qué quedó pendiente.

## Entrega

Fecha: 2026-12-04.

### Cambios

- `src/shared/ui/legal-consent-cookie.ts`, su prueba, `legal-consent.tsx` y `legal-consent.module.css`: trasladados desde los componentes de la tienda, sin reexportaciones antiguas. Se conserva la cookie (nombre, valor, duración y atributos); el analizador común también recibe el valor ya decodificado del servidor.
- `src/shared/ui/use-legal-consent-gate.tsx` y su prueba: un solo gancho intercepta únicamente los botones marcados de pedido. El modal se monta al pedir, fuera del formulario; permite Cancelar y Escape, devuelve el foco y reinicia las casillas. Aceptar guarda la cookie y usa `requestSubmit` con el botón original.
- `src/app/(store)/layout.tsx`, `carrito/_components/send-cart-button.tsx`, `src/modules/ordering/presentation/purchase-panel.tsx` y `whatsapp-order-form.tsx`: navegación sin aviso; aceptación en carrito, ficha, barra móvil y destacado, sin bloquear agregar al carrito. Se adaptaron las pruebas existentes de presentación para el caso de aceptación vigente.
- `src/server/legal-consent.ts` y su prueba; `src/server/actions/order-actions.ts`, `cart-actions.ts` y sus pruebas: lectura común con `cookies()`, sin doble decodificación; ambas acciones rechazan pedidos sin aceptación vigente antes de consultar el caso de uso. Se prueban ausencia, versiones antiguas, datos dañados y aceptación vigente.
- `e2e/storefront.spec.ts`: reemplazado el bloque del aviso de entrada por aceptación al pedir, con navegación libre, carrito, cancelación, foco, casillas, enlaces, cookie, cantidad de la ficha, barra móvil y destacado. Se conservan los recorridos existentes con cookie vigente, documentos indexables y HTML completo sin aviso. `e2e/panel.spec.ts` solo cambia la importación de la cookie.
- `docs/architecture/README.md`, `docs/roadmap.md`, historial del ADR-0016 (2026-12-04) y `DESIGN.md`: flujo y accesibilidad actualizados.

### Ajustes de la revisión (decisión del dueño, 2026-12-04)

Después de escrita la orden, el dueño decidió medir a todos los visitantes y dejar la aceptación expresa para el momento del pedido. Esto reemplaza el punto D y la regla de no cambiar los documentos:

- `analytics.tsx`: GA4 carga en toda la tienda (no en el panel) sin esperar la aceptación; su prueba lo verifica.
- Términos: la sección 1 explica que se navega sin registrarse, que la aceptación expresa de los dos documentos se pide antes de enviar el pedido y se recuerda un año, y que la tienda mide su uso con Google Analytics; la sección 5 suma el paso de aceptación; la 14 dice que una versión nueva se acepta en el próximo pedido.
- Política de privacidad: la sección 3 describe los datos de navegación que registra Google Analytics y para qué; la 4, las cookies de medición (`_ga` y `_ga_<identificador>`, dos años) y cómo bloquearlas o evitar la medición; la 5 agrega a Google como encargado; la 10, la nueva aceptación en el próximo pedido.
- `STORE.legal`: las dos fechas de vigencia pasan a 2026-12-04, así que quien aceptó una versión anterior vuelve a ver las casillas en su próximo pedido.
- El texto del error de aceptación faltante queda en una sola constante (`LEGAL_CONSENT_REQUIRED`).
- Documentación: `docs/architecture/README.md`, `docs/roadmap.md`, ADR-0016 y `.env.example`.

### Verificación

- `npm run verify`: tipos, lint, arquitectura, formato y pruebas con cobertura en verde.
- `npm run test:e2e` sobre la compilación de producción: todo en verde (los dos casos omitidos son el que ya se omitía antes y "Pedir" de la barra fija en escritorio, que solo existe en celular y se prueba en el proyecto móvil).
